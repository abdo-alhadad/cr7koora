import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Arrow, Check, Clock, Pin, Shield } from '../components/Icons'
import { getVenue, nextDays, priceFor, money, timeLabel, codeFor, isPastHour } from '../data'
import { useStore } from '../store'
import { api } from '../api'

export default function Booking() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { addBooking } = useStore()

  const venue = getVenue(params.get('venue'))
  const courtId = params.get('court')
  const pitchId = Number(params.get('pitch')) || null
  const date = params.get('date')
  const hours = (params.get('hours') || '')
    .split(',')
    .filter(Boolean)
    .map(Number)
    .sort((a, b) => a - b)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  if (!venue || !courtId || !hours.length) {
    return (
      <div className="wrap section">
        <h1>الحجز مش مكتمل</h1>
        <p className="muted">اختار ملعب وموعد الأول.</p>
        <Link className="btn btn-green" to="/courts">ارجع للملاعب</Link>
      </div>
    )
  }

  const court = venue.courts.find((c) => c.id === courtId)
  const day = nextDays(7).find((d) => d.iso === date)
  const total = hours.reduce((s, h) => s + priceFor(venue, h, courtId), 0)
  const code = codeFor(`${venue.id}${courtId}${date}${hours.join('-')}${name}`)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (name.trim().length < 3) errs.name = 'اكتب اسمك بالكامل'
    const digits = phone.replace(/\D/g, '')
    if (!/^01\d{9}$/.test(digits)) errs.phone = 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01'
    if (hours.some((hour) => isPastHour(date, hour))) errs.form = 'الميعاد ده فات. ارجع للجدول واختار ميعاد جاي.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setSending(true)
    let serverBooking = null
    try {
      serverBooking = await api.createBooking({
        venueSlug: venue.id,
        pitchId: pitchId ?? venue.courts.findIndex((item) => item.id === courtId) + 1,
        date,
        hours,
        name: name.trim(),
        phone: phone.trim(),
      })
    } catch (error) {
      setSending(false)
      setErrors({
        form:
          error.message === 'slot_already_booked'
            ? 'الميعاد ده اتحجز قبلك. ارجع للجدول واختار ميعاد تاني.'
            : error.message === 'slot_in_past'
              ? 'الميعاد ده فات. ارجع للجدول واختار ميعاد جاي.'
              : 'مش عارفين نأكد الحجز دلوقتي. جرّب تاني بعد شوية.',
      })
      return
    }
    const finalCode = serverBooking && serverBooking.booking ? serverBooking.booking.code : code
    const booking = {
      code: finalCode,
      venueId: venue.id,
      venueName: venue.name,
      courtId,
      courtName: court.name,
      date,
      start: hours[0],
      hours: hours.length,
      slotHours: hours,
      name: name.trim(),
      phone: phone.trim(),
      note: note.trim(),
      total,
      status: 'مؤكد',
      source: 'user',
      createdAt: new Date().toISOString(),
    }
    addBooking(booking)
    setTimeout(() => navigate(`/confirmation/${finalCode}`), 420)
  }

  return (
    <div className="book-page">
      <div className="wrap">
        <nav className="crumbs">
          <Link to="/">الرئيسية</Link>
          <span>/</span>
          <Link to="/courts">الملاعب</Link>
          <span>/</span>
          <Link to={`/court/${venue.id}?date=${date}`}>{venue.name}</Link>
          <span>/</span>
          <b>تأكيد الحجز</b>
        </nav>

        <header className="pagehead-slim">
          <h1>فاضل بس اسمك ورقمك</h1>
          <p className="muted">هنبعتلك كود التأكيد على الشاشة دي، وتقدر تعرضه في المكان.</p>
        </header>

        <div className="book-grid">
          <form className="book-form" onSubmit={submit} noValidate>
            <div className="form-block">
              <h2>بيانات الحجز</h2>

              <label className={`field-box ${errors.name ? 'has-error' : ''}`}>
                <span>الاسم بالكامل</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: عبد الرحمن محمد"
                  autoComplete="name"
                />
                {errors.name && <em>{errors.name}</em>}
              </label>

              <label className={`field-box ${errors.phone ? 'has-error' : ''}`}>
                <span>رقم الموبايل</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                />
                {errors.phone && <em>{errors.phone}</em>}
              </label>

              <label className="field-box">
                <span>ملاحظات (اختياري)</span>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="مثال: محتاجين أحذية للإيجار"
                />
              </label>
            </div>

            <div className="form-block pay-block">
              <h2>طريقة الدفع</h2>
              <div className="pay-option">
                <span className="pay-radio" aria-hidden="true"><Check width={14} height={14} /></span>
                <div>
                  <b>الدفع في المكان</b>
                  <p>تدفع كاش أو إنستاباي لما توصل الملعب. مفيش دفع أونلاين.</p>
                </div>
              </div>
              <div className="pay-note">
                <Shield width={17} height={17} />
                إلغاء مجاني لحد 3 ساعات قبل الميعاد.
              </div>
            </div>

            {errors.form && (
              <p className="summary-hint" style={{ color: '#B42318' }}>{errors.form}</p>
            )}

            <button className="btn btn-green btn-lg btn-block" type="submit" disabled={sending}>
              {sending ? 'بيتم تأكيد الحجز…' : 'أكد الحجز'}
              {!sending && <Arrow width={18} height={18} />}
            </button>
          </form>

          <aside className="book-aside">
            <div className="summary">
              <span className="kicker">الحجز</span>
              <h3>{venue.name}</h3>
              <p className="summary-area">
                <Pin width={15} height={15} />
                {venue.area}
              </p>

              <div className="summary-thumb">
                <img src={venue.img} alt="" />
              </div>

              <dl className="summary-list">
                <div>
                  <dt>اليوم</dt>
                  <dd>{day ? `${day.weekday} · ${day.day} ${day.month}` : date}</dd>
                </div>
                <div>
                  <dt>الملعب</dt>
                  <dd>{court.name}</dd>
                </div>
                <div>
                  <dt>الوقت</dt>
                  <dd dir="ltr">
                    {timeLabel(hours[0])}
                    {hours.length > 1 ? ` — ${timeLabel(hours[hours.length - 1] + 1)}` : ''}
                  </dd>
                </div>
                <div>
                  <dt>المدة</dt>
                  <dd>
                    <Clock width={14} height={14} /> {hours.length} ساعة
                  </dd>
                </div>
              </dl>

              <div className="summary-lines">
                {hours.map((h) => (
                  <div key={h}>
                    <span dir="ltr">{timeLabel(h)}</span>
                    <b>{money(priceFor(venue, h, courtId))}</b>
                  </div>
                ))}
              </div>

              <div className="summary-total">
                <span>الإجمالي</span>
                <b>{money(total)}</b>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
