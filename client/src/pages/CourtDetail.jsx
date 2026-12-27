import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { api, tryApi } from '../api'
import { Arrow, Check, Clock, Pin, Star, Court as CourtIcon } from '../components/Icons'
import {
  HOURS, getVenue, nextDays, isTaken, isPastHour, isPrime, priceFor, money, timeLabel, mapLink, PRICE,
} from '../data'

export default function CourtDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const venue = getVenue(id)
  const days = nextDays(7)
  const date = params.get('date') || days[0].iso
  const [period, setPeriod] = useState('all')
  const [sel, setSel] = useState({ courtId: null, hours: [] })
  const [live, setLive] = useState(null)

  useEffect(() => {
    let active = true
    tryApi(() => api.slots(id, date)).then((result) => {
      if (active && result && result.pitches) setLive(result)
    })
    return () => { active = false }
  }, [id, date])

  const livePitchFor = (courtId) => {
    if (!live || !venue) return null
    const index = venue.courts.findIndex((c) => c.id === courtId)
    const court = venue.courts[index]
    if (!court) return null
    return live.pitches.find((item) => item.name === court.name) ?? live.pitches[index] ?? null
  }

  const liveTaken = (courtId, hour) => {
    const pitch = livePitchFor(courtId)
    const slot = pitch && pitch.slots.find((item) => item.hour === hour)
    return slot ? slot.taken : null
  }

  const pitchIdFor = (courtId) => {
    const pitch = livePitchFor(courtId)
    return pitch ? pitch.id : null
  }

  if (!venue) {
    return (
      <div className="wrap section">
        <h1>الملعب مش موجود</h1>
        <Link className="btn btn-green" to="/courts">ارجع للملاعب</Link>
      </div>
    )
  }

  const visibleHours = HOURS.filter((h) =>
    period === 'afternoon' ? h < 18 : period === 'evening' ? h >= 18 : true,
  )

  const livePast = (courtId, h) => {
    const pitch = livePitchFor(courtId)
    const slot = pitch && pitch.slots.find((item) => item.hour === h)
    return slot && typeof slot.past === 'boolean' ? slot.past : null
  }

  const isPast = (courtId, h) => livePast(courtId, h) ?? isPastHour(date, h)
  const isSelected = (courtId, h) => sel.courtId === courtId && sel.hours.includes(h)

  const pick = (courtId, h) => {
    const taken = liveTaken(courtId, h) ?? isTaken(venue.id, courtId, date, h)
    if (isPast(courtId, h) || taken) return
    setSel((prev) => {
      if (prev.courtId !== courtId) return { courtId, hours: [h] }
      if (prev.hours.includes(h)) {
        return { courtId, hours: prev.hours.filter((x) => x !== h) }
      }
      const min = Math.min(...prev.hours)
      const max = Math.max(...prev.hours)
      const adjacent = h === min - 1 || h === max + 1
      if (adjacent && prev.hours.length < 3) {
        return { courtId, hours: [...prev.hours, h].sort((a, b) => a - b) }
      }
      return { courtId, hours: [h] }
    })
  }

  const selCourt = venue.courts.find((c) => c.id === sel.courtId)
  const total = useMemo(
    () => sel.hours.reduce((sum, h) => sum + priceFor(venue, h, sel.courtId), 0),
    [sel.hours, venue, sel.courtId],
  )

  const goBook = () => {
    if (!sel.courtId) return
    navigate(
      `/book?venue=${venue.id}&court=${sel.courtId}&pitch=${pitchIdFor(sel.courtId) ?? ''}&date=${date}&hours=${sel.hours.join(',')}`,
    )
  }

  const freeToday = venue.courts.reduce(
    (n, c) => n + HOURS.filter((h) => !isTaken(venue.id, c.id, date, h) && !isPast(c.id, h)).length,
    0,
  )

  return (
    <div className="detail-page">
      <div className="wrap">
        <nav className="crumbs">
          <Link to="/">الرئيسية</Link>
          <span>/</span>
          <Link to="/courts">الملاعب</Link>
          <span>/</span>
          <b>{venue.name}</b>
        </nav>

        <header className="venue-head">
          <div>
            <h1>{venue.name}</h1>
            <p className="venue-sub">
              <Pin width={16} height={16} />
              {venue.address}
            </p>
            <a className="venue-map" href={mapLink(venue)} target="_blank" rel="noreferrer">
              شوف المكان على خريطة جوجل
            </a>
            <div className="venue-badges">
              <span className="rating">
                <Star width={15} height={15} />
                {venue.rating}
                <i>({venue.reviews} تقييم)</i>
              </span>
              {venue.tags.map((t) => (
                <span key={t} className="badge">{t}</span>
              ))}
            </div>
          </div>

          <div className="venue-price">
            <span>سعر الساعة</span>
            <b>{money(PRICE)}</b>
            <i>سعر واحد لكل المواعيد</i>
          </div>
        </header>

        <Reveal className="venue-media">
          <img src={venue.img} alt={`ملعب ${venue.name}`} />
          <div className="venue-media-facts">
            <div>
              <CourtIcon width={18} height={18} />
              <b>{venue.courts.length}</b>
              <span>{venue.courts.length === 1 ? 'ملعب' : 'ملاعب'}</span>
            </div>
            <div>
              <Clock width={18} height={18} />
              <b>{venue.open}</b>
              <span>مواعيد العمل</span>
            </div>
            <div>
              <Check width={18} height={18} />
              <b>{freeToday}</b>
              <span>موعد فاضي</span>
            </div>
          </div>
        </Reveal>

        <div className="booking-grid">
          <div className="booking-main">
            <div className="daybar">
              <span className="daybar-label">اليوم</span>
              <div className="daybar-scroll">
                {days.map((d) => (
                  <Link
                    key={d.iso}
                    to={`/court/${venue.id}?date=${d.iso}`}
                    className={`day-chip ${date === d.iso ? 'is-active' : ''}`}
                  >
                    <span>{d.isToday ? 'النهاردة' : d.weekday}</span>
                    <b>{d.day}</b>
                    <i>{d.month}</i>
                  </Link>
                ))}
              </div>
            </div>

            <div className="slots-head">
              <div>
                <h2>المواعيد</h2>
                <p>اختار ساعة أو ساعتين ورا بعض. المتاح بلون فاتح، والمحجوز مقفول.</p>
              </div>
              <div className="seg small">
                {[
                  { id: 'all', label: 'كل اليوم' },
                  { id: 'afternoon', label: 'بعد الضهر' },
                  { id: 'evening', label: 'بالليل' },
                ].map((p) => (
                  <button
                    key={p.id}
                    className={period === p.id ? 'is-active' : ''}
                    onClick={() => setPeriod(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="legend">
              <span><i className="lg free" /> متاح</span>
              <span><i className="lg taken" /> محجوز</span>
              <span><i className="lg picked" /> اختيارك</span>
              <span><i className="lg past" /> انتهى وقته</span>
            </div>

            <div className="slots-wrap">
              <table className="slots">
                <thead>
                  <tr>
                    <th scope="col">الوقت</th>
                    {venue.courts.map((c) => (
                      <th scope="col" key={c.id}>{c.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleHours.map((h) => (
                    <tr key={h}>
                      <th scope="row" className={isPrime(h) ? 'prime' : ''}>
                        <span dir="ltr">{timeLabel(h)}</span>
                        {isPrime(h) && <em>ذروة</em>}
                      </th>
                      {venue.courts.map((c) => {
                        const taken = liveTaken(c.id, h) ?? isTaken(venue.id, c.id, date, h)
                        const past = isPast(c.id, h)
                        const picked = isSelected(c.id, h)
                        return (
                          <td key={c.id}>
                            <button
                              className={`slot ${taken ? 'is-taken' : ''} ${past ? 'is-past' : ''} ${picked ? 'is-picked' : ''}`}
                              onClick={() => pick(c.id, h)}
                              disabled={taken || past}
                              aria-pressed={picked}
                              aria-label={`${c.name} ${timeLabel(h)} ${past ? 'فات' : taken ? 'محجوز' : 'متاح'}`}
                            >
                              {past ? (
                                <span>فات</span>
                              ) : picked ? (
                                <span className="slot-pick">
                                  <Check width={16} height={16} />
                                  <b dir="ltr">{timeLabel(h)}</b>
                                </span>
                              ) : taken ? (
                                <span>محجوز</span>
                              ) : (
                                <>
                                  <b dir="ltr">{timeLabel(h)}</b>
                                  <em>{priceFor(venue, h, c.id)} ج.م</em>
                                </>
                              )}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="slots-mobile">
              {venue.courts.map((c) => (
                <div className="m-court" key={c.id}>
                  <h3>{c.name}</h3>
                  <div className="m-grid">
                    {visibleHours.map((h) => {
                      const taken = liveTaken(c.id, h) ?? isTaken(venue.id, c.id, date, h)
                      const past = isPast(c.id, h)
                      const picked = isSelected(c.id, h)
                      return (
                        <button
                          key={h}
                          className={`m-slot ${taken ? 'is-taken' : ''} ${past ? 'is-past' : ''} ${picked ? 'is-picked' : ''}`}
                          onClick={() => pick(c.id, h)}
                          disabled={taken || past}
                        >
                          <b dir="ltr">{timeLabel(h)}</b>
                          <em>{past ? 'فات' : taken ? 'محجوز' : `${priceFor(venue, h, c.id)} ج.م`}</em>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <p className="venue-note">{venue.note}</p>
          </div>

          <aside className="booking-aside">
            <div className="summary">
              <span className="kicker">ملخص الحجز</span>
              <h3>{venue.name}</h3>
              <p className="summary-area">
                <Pin width={15} height={15} />
                {venue.area}
              </p>

              <dl className="summary-list">
                <div>
                  <dt>اليوم</dt>
                  <dd>
                    {nextDays(7).find((d) => d.iso === date)?.weekday} ·{' '}
                    {nextDays(7).find((d) => d.iso === date)?.day}{' '}
                    {nextDays(7).find((d) => d.iso === date)?.month}
                  </dd>
                </div>
                <div>
                  <dt>الملعب</dt>
                  <dd>{selCourt ? selCourt.name : 'لسه ماختارتش'}</dd>
                </div>
                <div>
                  <dt>الوقت</dt>
                  <dd>
                    {sel.hours.length ? (
                      <span dir="ltr">
                        {timeLabel(sel.hours[0])}
                        {sel.hours.length > 1 ? ` — ${timeLabel(sel.hours[sel.hours.length - 1] + 1)}` : ''}
                      </span>
                    ) : (
                      'اختار من الجدول'
                    )}
                  </dd>
                </div>
                <div>
                  <dt>المدة</dt>
                  <dd>{sel.hours.length ? `${sel.hours.length} ساعة` : '—'}</dd>
                </div>
              </dl>

              <div className="summary-total">
                <span>الإجمالي</span>
                <b>{sel.hours.length ? money(total) : '—'}</b>
              </div>

              <button
                className="btn btn-green btn-block"
                disabled={!sel.courtId}
                onClick={goBook}
              >
                كمل الحجز
                <Arrow width={18} height={18} />
              </button>
              <p className="summary-hint">تدفع في المكان. إلغاء مجاني قبل 3 ساعات.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
