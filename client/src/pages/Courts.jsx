import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import VenueCard from '../components/VenueCard'
import Reveal from '../components/Reveal'
import { AREAS, VENUES, FORMATS, nextDays } from '../data'
import { Arrow } from '../components/Icons'

const SORTS = [
  { id: 'rating', label: 'الأعلى تقييمًا' },
  { id: 'price', label: 'الأقرب' },
  { id: 'free', label: 'الأكتر مواعيد فاضية' },
]

export default function Courts() {
  const [params, setParams] = useSearchParams()
  const days = nextDays(7)
  const area = params.get('area') || 'all'
  const date = params.get('date') || days[0].iso
  const [format, setFormat] = useState('all')
  const [sort, setSort] = useState('rating')

  const list = useMemo(() => {
    let items = area === 'all' ? VENUES : VENUES.filter((v) => v.areaId === area)
    if (format !== 'all') items = items.filter((v) => v.courts.some((c) => c.format === format))
    if (sort === 'rating') items = [...items].sort((a, b) => b.rating - a.rating)
    if (sort === 'free') items = [...items].sort((a, b) => b.reviews - a.reviews)
    return items
  }, [area, format, sort])

  const setArea = (id) => {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('area')
    else next.set('area', id)
    setParams(next, { replace: true })
  }

  const setDate = (iso) => {
    const next = new URLSearchParams(params)
    next.set('date', iso)
    setParams(next, { replace: true })
  }

  const areaName = area === 'all' ? 'كل مناطق دمياط' : AREAS.find((a) => a.id === area)?.name || 'دمياط'

  return (
    <div className="courts-page">
      <section className="pagehead">
        <div className="wrap">
          <nav className="crumbs">
            <Link to="/">الرئيسية</Link>
            <span>/</span>
            <b>الملاعب</b>
          </nav>
          <h1>اختار منطقتك والملعب</h1>
          <p className="pagehead-lede">
            13 منطقة في محافظة دمياط، وملعبين في كل منطقة — 5 ضد 5 و7 ضد 7. الساعة 200 جنيه
            في كل الملاعب، وتدفعها في المكان.
          </p>

          <div className="city-tabs" role="tablist" aria-label="مناطق دمياط">
            {AREAS.map((a) => (
              <button
                key={a.id}
                role="tab"
                aria-selected={area === a.id}
                className={`city-tab ${area === a.id ? 'is-active' : ''}`}
                onClick={() => setArea(a.id)}
              >
                <b>{a.name}</b>
                <span>{a.hint}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="daybar">
            <span className="daybar-label">اليوم</span>
            <div className="daybar-scroll">
              {days.map((d) => (
                <button
                  key={d.iso}
                  className={`day-chip ${date === d.iso ? 'is-active' : ''}`}
                  onClick={() => setDate(d.iso)}
                >
                  <span>{d.isToday ? 'النهاردة' : d.weekday}</span>
                  <b>{d.day}</b>
                  <i>{d.month}</i>
                </button>
              ))}
            </div>
          </div>

          <div className="filters">
            <div className="seg">
              {[{ id: 'all', label: 'الكل' }, ...FORMATS].map((f) => (
                <button
                  key={f.id}
                  className={format === f.id ? 'is-active' : ''}
                  onClick={() => setFormat(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="sort">
              <span>ترتيب:</span>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  className={sort === s.id ? 'is-active' : ''}
                  onClick={() => setSort(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <p className="results-count">
            <b>{list.length}</b> أماكن في {areaName} · {days.find((d) => d.iso === date)?.weekday}{' '}
            {days.find((d) => d.iso === date)?.day} {days.find((d) => d.iso === date)?.month}
          </p>

          <div className="vgrid vgrid-2">
            {list.map((v, i) => (
              <Reveal key={v.id} delay={i * 60}>
                <VenueCard venue={v} date={date} />
              </Reveal>
            ))}
          </div>

          {list.length === 0 && (
            <div className="empty">
              <p>مفيش أماكن بالفلتر ده.</p>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setFormat('all')
                  setArea('all')
                }}
              >
                شيل الفلتر
              </button>
            </div>
          )}

          <div className="next-city">
            <div>
              <span className="kicker">كل المناطق</span>
              <h3>الزرقا ورأس البر وكفر سعد — كلهم جوه دمياط</h3>
            </div>
            <button className="btn btn-ghost" onClick={() => setArea('all')}>
              شوف كل دمياط
              <Arrow width={17} height={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
