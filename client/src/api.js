const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  const type = response.headers.get('content-type') || ''
  if (!type.includes('application/json')) throw new Error('api_unavailable')
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message || payload.error || 'request_failed')
  return payload
}

export const api = {
  areas: () => request('/areas'),
  venues: ({ area, format } = {}) => {
    const params = new URLSearchParams()
    if (area && area !== 'all') params.set('area', area)
    if (format && format !== 'all') params.set('format', format)
    const suffix = params.toString() ? `?${params.toString()}` : ''
    return request(`/venues${suffix}`)
  },
  venue: (slug) => request(`/venues/${slug}`),
  slots: (slug, date) => request(`/venues/${slug}/slots?date=${date}`),
  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  booking: (code) => request(`/bookings/${encodeURIComponent(code)}`),
  adminLogin: (password) => request('/admin/login', { method: 'POST', body: JSON.stringify({ password }) }),
  adminBookings: (token) => request('/admin/bookings', { headers: { Authorization: `Bearer ${token}` } }),
  adminCancel: (code, token) =>
    request(`/admin/bookings/${encodeURIComponent(code)}/cancel`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminReschedule: (code, body, token) =>
    request(`/admin/bookings/${encodeURIComponent(code)}/reschedule`, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { Authorization: `Bearer ${token}` },
    }),
}

export async function tryApi(operation, fallback = null) {
  try {
    return await operation()
  } catch (error) {
    return fallback
  }
}
