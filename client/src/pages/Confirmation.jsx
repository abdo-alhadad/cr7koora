import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Arrow, Check, Copy, Pin, Clock, Court as CourtIcon } from '../components/Icons'
import { useStore } from '../store'
import { api, tryApi } from '../api'
import { longDate, money, timeLabel } from '../data'

export default function Confirmation() {
  const { code } = useParams()
  const { findBooking } = useStore()
  const localBooking = findBooking(code)
  const [remoteBooking, setRemoteBooking] = useState(null)

  useEffect(() => {
    if (localBooking) return
    let active = true
    tryApi(() => api.booking(code)).then((result) => {
      if (!active || !result || !result.booking) return
      const found = result.booking
      setRemoteBooking({
        code: found.code,
        venueId: found.venue.slug,
        venueName: found.venue.name,
        courtName: found.pitch.name,
        date: found.date,
        start: found.hours[0],
        hours: found.hours.length,
        total: found.total,
      })
    })
    return () => { active = false }
  }, [code, localBooking])

  const booking = localBooking || remoteBooking
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (!booking) {
    return (
      <div className="wrap section">
        <h1>مفيش حجز بالكود ده</h1>
        <p className="muted">يمكن الكود اتكتب غلط، أو الحجز اتعمل على جهاز تاني.</p>
        <Link className="btn btn-green" to="/courts">احجز من جديد</Link>
      </div>
    )
  }

  return (
    <div className="confirm-page">
      <div className="wrap">
        <div className="confirm-card">
          <div className="confirm-check" aria-hidden="true">
            <Check width={30} height={30} />
          </div>

          <span className="kicker">تم الحجز</span>
          <h1>الملعب محجوز باسمك</h1>
          <p className="confirm-lede">
            هتلاقي نفس التفاصيل في حسابك على المنصة. اعرض الكود ده في الاستقبال.
          </p>

          <div className="confirm-code">
            <span>كود التأكيد</span>
            <b dir="ltr">{booking.code}</b>
            <button onClick={copy} className="copy-btn" aria-label="انسخ الكود">
              <Copy width={17} height={17} />
              {copied ? 'اتنسخ' : 'انسخ'}
            </button>
          </div>

          <dl className="confirm-list">
            <div>
              <dt><Pin width={15} height={15} /> المكان</dt>
              <dd>{booking.venueName} — {booking.courtName}</dd>
            </div>
            <div>
              <dt><Clock width={15} height={15} /> الميعاد</dt>
              <dd>
                {longDate(booking.date)} · <span dir="ltr">{timeLabel(booking.start)}</span>
                {booking.hours > 1 && (
                  <> — <span dir="ltr">{timeLabel(booking.start + booking.hours)}</span></>
                )}
              </dd>
            </div>
            <div>
              <dt><CourtIcon width={15} height={15} /> المدة</dt>
              <dd>{booking.hours} ساعة</dd>
            </div>
            <div>
              <dt>الإجمالي</dt>
              <dd><b>{money(booking.total)}</b> — تدفع في المكان</dd>
            </div>
          </dl>

          <div className="confirm-actions">
            <Link to="/courts" className="btn btn-green">
              احجز موعد تاني
              <Arrow width={18} height={18} />
            </Link>
            <Link to={`/court/${booking.venueId}`} className="btn btn-ghost">
              صفحة الملعب
            </Link>
          </div>

          <p className="confirm-fine">
            إلغاء مجاني لحد 3 ساعات قبل الميعاد. بعد كده الحجز بيتم خصمه.
          </p>
        </div>
      </div>
    </div>
  )
}
