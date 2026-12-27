const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hour12: false,
})

export function cairoNow(now = new Date()) {
  const parts = formatter.formatToParts(now)
  const value = (type) => parts.find((part) => part.type === type).value
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    hour: Number(value('hour')) % 24,
  }
}

export function isPastSlot(date, hour, now = new Date()) {
  const current = cairoNow(now)
  if (date < current.date) return true
  if (date > current.date) return false
  return hour <= current.hour
}
