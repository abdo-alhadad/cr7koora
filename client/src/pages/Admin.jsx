import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { HOURS, longDate, money, timeLabel } from '../data'

const TOKEN_KEY = 'cr7-admin-token'

const MESSAGES = {
  invalid_password: 'كود الدخول غلط',
  too_many_attempts: 'محاولات دخول كتير — استنى 10 دقايق وجرب تاني',
  unauthorized: 'الجلسة انتهت، ادخل الكود تاني',
  admin_disabled: 'صفحة الأدمن مش متفعلة على السيرفر (ADMIN_PASSWORD مش متظبط)',
  booking_not_found: 'الحجز مش موجود',
  already_cancelled: 'الحجز ملغي بالفعل',
  booking_not_confirmed: 'الحجز ملغي، مينفعش يتعدل',
  slot_already_booked: 'الميعاد ده محجوز، اختار ميعاد تاني',
  slot_not_found: 'المواعيد دي مش متاحة للملعب ده',
  slot_in_past: 'الميعاد ده فات',
  api_unavailable: 'السيرفر مش راد، جرب تاني',
  invalid_date: 'التاريخ غلط',
  invalid_hours: 'الساعات غلط',
}

const message = (error) => MESSAGES[error?.message] || 'حصل خطأ، جرب تاني'

function stamp(value) {
  if (!value) return '—'
  const date = new Date(value)
  const day = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric',
  }).format(date)
  const time = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(date)
  return `${day} — ${time}`
}

const hoursLabel = (hours) => (hours || []).map(timeLabel).join(' و ')

function Login({ onDone }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (!password.trim()) return
    setBusy(true)
    setError('')
    try {
      const result = await api.adminLogin(password.trim())
      sessionStorage.setItem(TOKEN_KEY, result.token)
      onDone(result.token)
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-card" onSubmit={submit}>
        <span className="kicker">لوحة التحكم</span>
        <h1>حجوزات CR7 كورة</h1>
        <p className="admin-sub">ادخل كود الدخول عشان تشوف الحجوزات وتتحكم فيها.</p>
        <label className="admin-field">
          <span>كود الدخول</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            autoFocus
          />
        </label>
        {error && <p className="admin-error">{error}</p>}
        <button className="btn btn-green btn-block" type="submit" disabled={busy}>
          {busy ? 'بيدخل…' : 'دخول'}
        </button>
      </form>
    </div>
  )
}

function RescheduleForm({ booking, onCancel, onSaved }) {
  const [date, setDate] = useState(booking.date)
  const [start, setStart] = useState(booking.hours?.[0] ?? HOURS[0])
  const [count, setCount] = useState(booking.hours?.length ?? 1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const hours = useMemo(() => {
    const list = []
    for (let index = 0; index < Number(count); index += 1) {
      const hour = Number(start) + index
      if (hour <= 23) list.push(hour)
    }
    return list
  }, [start, count])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.adminReschedule(booking.code, { date, hours }, sessionStorage.getItem(TOKEN_KEY))
      onSaved()
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="admin-reschedule" onSubmit={submit}>
      <label className="admin-field admin-field-sm">
        <span>التاريخ</span>
        <input type="date" value={date} min={booking.date} onChange={(event) => setDate(event.target.value)} />
      </label>
      <label className="admin-field admin-field-sm">
        <span>تبدأ الساعة</span>
        <select value={start} onChange={(event) => setStart(Number(event.target.value))}>
          {HOURS.map((hour) => <option key={hour} value={hour}>{timeLabel(hour)}</option>)}
        </select>
      </label>
      <label className="admin-field admin-field-sm">
        <span>عدد الساعات</span>
        <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
          {[1, 2, 3].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <div className="admin-reschedule-actions">
        <span className="admin-hint">{hours.length ? hoursLabel(hours) : 'اختار ساعات'}</span>
        <button className="btn btn-green" type="submit" disabled={busy || hours.length === 0}>
          {busy ? 'بيحفظ…' : 'حفظ الميعاد'}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onCancel}>إلغاء</button>
      </div>
      {error && <p className="admin-error">{error}</p>}
    </form>
  )
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async (activeToken) => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminBookings(activeToken)
      setData(result)
    } catch (err) {
      if (err?.message === 'unauthorized') {
        sessionStorage.removeItem(TOKEN_KEY)
        setToken('')
      }
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (token) load(token)
  }, [token, load])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  async function cancelBooking(booking) {
    const ok = window.confirm(`متأكد إنك عايز تلغي حجز ${booking.code} — ${booking.customerName}؟`)
    if (!ok) return
    try {
      await api.adminCancel(booking.code, token)
      setNotice(`تم إلغاء الحجز ${booking.code}`)
      await load(token)
    } catch (err) {
      setError(message(err))
    }
  }

  const bookings = data?.bookings ?? []

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return bookings.filter((booking) => {
      if (filter !== 'all' && booking.status !== filter) return false
      if (!term) return true
      return [booking.code, booking.customerName, booking.customerPhone, booking.venue?.name, booking.pitch?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    })
  }, [bookings, filter, query])

  if (!token) {
    return (
      <div className="admin">
        <header className="admin-top">
          <Link to="/" className="admin-brand">
            <span className="brand-mark" aria-hidden="true">7</span>
            <span className="brand-txt"><b>CR7 كورة</b><i>CR7 KOORA</i></span>
          </Link>
          <Link to="/" className="admin-link">الموقع</Link>
        </header>
        <Login onDone={(value) => setToken(value)} />
      </div>
    )
  }

  return (
    <div className="admin">
      <header className="admin-top">
        <Link to="/" className="admin-brand">
          <span className="brand-mark" aria-hidden="true">7</span>
          <span className="brand-txt"><b>CR7 كورة</b><i>ADMIN</i></span>
        </Link>
        <div className="admin-top-actions">
          <button className="btn btn-ghost" onClick={() => load(token)} disabled={loading}>
            {loading ? 'بيحدّث…' : 'تحديث'}
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              sessionStorage.removeItem(TOKEN_KEY)
              setToken('')
              setData(null)
            }}
          >
            خروج
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-head">
          <div>
            <span className="kicker">الحجوزات</span>
            <h1>لوحة تحكم CR7 كورة</h1>
          </div>
          <div className="admin-stats">
            <div className="admin-stat">
              <b>{data?.count ?? 0}</b>
              <span>إجمالي الحجوزات</span>
            </div>
            <div className="admin-stat">
              <b>{data?.confirmed ?? 0}</b>
              <span>مؤكدة</span>
            </div>
            <div className="admin-stat">
              <b>{data?.cancelled ?? 0}</b>
              <span>ملغية</span>
            </div>
          </div>
        </div>

        <div className="admin-toolbar">
          <input
            className="admin-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث بالكود أو الاسم أو التليفون"
          />
          <div className="admin-filters">
            {[['all', 'الكل'], ['confirmed', 'مؤكد'], ['cancelled', 'ملغي']].map(([value, label]) => (
              <button
                key={value}
                className={`admin-chip ${filter === value ? 'is-active' : ''}`}
                onClick={() => setFilter(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="admin-error">{error}</p>}
        {notice && <p className="admin-notice">{notice}</p>}

        {!loading && visible.length === 0 ? (
          <div className="admin-empty">
            <b>مفيش حجوزات</b>
            <span>لسه محدش حجز، أو الفلتر مش لاقي حاجة.</span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الكود</th>
                  <th>الاسم</th>
                  <th>التليفون</th>
                  <th>الملعب</th>
                  <th>التاريخ</th>
                  <th>الساعة</th>
                  <th>الإجمالي</th>
                  <th>الحالة</th>
                  <th>وقت الحجز</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((booking) => (
                  <Fragment key={booking.code}>
                    <tr className={booking.status === 'cancelled' ? 'is-cancelled' : ''}>
                      <td className="admin-code">
                        {booking.code}
                        {!booking.slots?.ok && <span className="admin-warn" title="صفوف المواعيد مش متطابقة مع الحجز">⚠</span>}
                      </td>
                      <td>{booking.customerName}</td>
                      <td dir="ltr">{booking.customerPhone}</td>
                      <td>
                        <b>{booking.pitch?.name || '—'}</b>
                        <span className="admin-cell-sub">{booking.venue?.name || '—'}{booking.pitch?.format ? ` · ${booking.pitch.format}` : ''}</span>
                      </td>
                      <td>{booking.date ? longDate(booking.date) : '—'}</td>
                      <td>{hoursLabel(booking.hours)}</td>
                      <td>{money(booking.total)}</td>
                      <td>
                        <span className={`admin-badge ${booking.status === 'confirmed' ? 'is-ok' : 'is-off'}`}>
                          {booking.status === 'confirmed' ? 'مؤكد' : 'ملغي'}
                        </span>
                      </td>
                      <td className="admin-cell-sub">{stamp(booking.createdAt)}</td>
                      <td>
                        {booking.status === 'confirmed' ? (
                          <div className="admin-actions">
                            <button
                              className="admin-btn"
                              type="button"
                              onClick={() => setEditing(editing === booking.code ? '' : booking.code)}
                            >
                              تغيير الميعاد
                            </button>
                            <button className="admin-btn admin-btn-danger" type="button" onClick={() => cancelBooking(booking)}>
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <span className="admin-cell-sub">—</span>
                        )}
                      </td>
                    </tr>
                    {editing === booking.code && (
                      <tr className="admin-edit-row">
                        <td colSpan={10}>
                          <RescheduleForm
                            booking={booking}
                            onCancel={() => setEditing('')}
                            onSaved={() => {
                              setEditing('')
                              setNotice(`تم تعديل ميعاد الحجز ${booking.code}`)
                              load(token)
                            }}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
