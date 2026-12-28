const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function cairoParts(value) {
  const entries = formatter.formatToParts(value).filter((part) => part.type !== 'literal')
  return Object.fromEntries(entries.map((part) => [part.type, Number(part.value)]))
}

export function cairoNow(now = new Date()) {
  const parts = cairoParts(now)
  return {
    date: `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`,
    hour: parts.hour % 24,
  }
}

export function isPastSlot(date, hour, now = new Date()) {
  const current = cairoNow(now)
  if (date < current.date) return true
  if (date > current.date) return false
  return hour <= current.hour
}

function cairoLocalTimestamp(date, hour) {
  const [year, month, day] = date.split('-').map(Number)
  if (!year || !month || !day || !Number.isInteger(hour) || hour < 0 || hour > 23) return NaN

  const target = Date.UTC(year, month - 1, day, hour)
  const offsets = new Set()
  for (const delta of [-36, 0, 36]) {
    const probe = target + delta * 60 * 60 * 1000
    const parts = cairoParts(new Date(probe))
    const localAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute, parts.second)
    offsets.add(localAsUtc - probe)
  }

  const matches = [...offsets]
    .map((offset) => target - offset)
    .filter((timestamp) => {
      const parts = cairoParts(new Date(timestamp))
      return parts.year === year && parts.month === month && parts.day === day && parts.hour % 24 === hour && parts.minute === 0 && parts.second === 0
    })

  // If a local time repeats at a daylight-saving transition, use the later occurrence.
  return matches.length ? Math.max(...matches) : NaN
}

export function isCancellationAllowed(date, startHour, now = new Date()) {
  const start = cairoLocalTimestamp(date, startHour)
  const latestAllowed = start - 3 * 60 * 60 * 1000
  return Number.isFinite(start) && now.getTime() <= latestAllowed
}
