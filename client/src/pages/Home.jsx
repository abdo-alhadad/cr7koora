import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Reveal from '../components/Reveal'
import Marquee from '../components/Marquee'
import { Arrow, Bolt, Clock, Phone, Pin, Shield, Users } from '../components/Icons'
import { AREAS, FORMATS, VENUES, formatLabel, freeCount, money, nextDays, nextFree, PRICE, timeLabel } from '../data'

const FEATURED = ['damietta-nile', 'newdamietta-arena', 'zarqa-pitches', 'raselbar-sea']

const STATS = [
  { value: 13, suffix: '', label: 'منطقة في دمياط' },
  { value: 26, suffix: '', label: 'ملعب 5 و7' },
  { value: PRICE, suffix: 'ج', label: 'الساعة في كل ملاعب' },
  { value: 12, suffix: 'س', label: 'شغالين كل يوم لحد 2 بالليل' },
]

const STEPS = [
  { n: '01', t: 'اختار المنطقة والملعب', d: '13 منطقة، وملعبين في كل منطقة — 5 ضد 5 و7 ضد 7. شوف الملاعب القريبة منك واختار اللي يناسبك.' },
  { n: '02', t: 'حدد اليوم والساعة', d: 'جدول المواعيد بيوضح الفاضي والمحجوز في نفس اللحظة. تقدر تحجز أكتر من ساعة ورا بعض.' },
  { n: '03', t: 'خد كود التأكيد', d: 'اكتب اسمك ورقمك، وتاخد كود حجز على الشاشة. تدفع في المكان كاش أو إنستاباي.' },
]

const FEATURES = [
  { icon: Bolt, t: 'نجيل صناعي وكشافات', d: 'كل ملاعبنا بنجيل صناعي جديد ونور كامل، فالملعب جاهز مهما كان الميعاد.' },
  { icon: Shield, t: 'حجز مؤكد في دقيقة', d: 'كود تأكيد فوري، وتقدر تعرضه من الموبايل عند الاستقبال.' },
  { icon: Clock, t: 'مواعيد واضحة', d: 'جدول المواعيد محدث، والفاضي والمحجوز مكتوبين من غير ما تكلم حد.' },
  { icon: Users, t: 'للفريق كله', d: 'ملاعب 5 ضد 5 و7 ضد 7، وتقدر تحجز أكتر من ساعة على نفس الملعب.' },
]

function useHeroVideo() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const conn = navigator.connection || {}
    const decide = () => {
      const slow = conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType || '')
      setOn(!motion.matches && !slow)
    }
    decide()
    if (motion.addEventListener) motion.addEventListener('change', decide)
    return () => {
      if (motion.removeEventListener) motion.removeEventListener('change', decide)
    }
  }, [])
  return on
}

function Counter({ value, suffix = '' }) {
  const ref = useRef(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value)
      return
    }
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          io.unobserve(e.target)
          const start = performance.now()
          const step = (now) => {
            const p = Math.min((now - start) / 900, 1)
            setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
            if (p < 1) raf = requestAnimationFrame(step)
          }
          raf = requestAnimationFrame(step)
        })
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])
  return (
    <b ref={ref} dir="ltr">
      {n}
      {suffix ? <i>{suffix}</i> : null}
    </b>
  )
}

function Ticket({ venue, date, index }) {
  const free = nextFree(venue, date)
  return (
    <Link to={`/court/${venue.id}?date=${date}`} className="ticket">
      <span className="ticket-num">{String(index + 1).padStart(2, '0')}</span>
      <div className="ticket-main">
        <h3>{venue.name}</h3>
        <p>
          <Pin width={14} height={14} />
          {venue.area}
          <span className="dot-sep ticket-fmt-sep" />
          <span className="ticket-fmt">{venue.courts.map((c) => formatLabel(c.format)).join(' · ')}</span>
          <span className="dot-sep" />
          {freeCount(venue, date)} موعد فاضي
        </p>
      </div>
      <div className="ticket-meta">
        <b>
          {money(PRICE)}
          <i>/ ساعة</i>
        </b>
        <span>{free ? <>أقرب فاضي الساعة <em dir="ltr">{timeLabel(free.hour).replace(':00', '')}</em></> : 'كامل النهاردة'}</span>
      </div>
      <span className="ticket-go">
        <Arrow width={20} height={20} />
      </span>
    </Link>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const today = nextDays(7)[0]
  const heroVideo = useHeroVideo()
  const [area, setArea] = useState('all')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const featured = FEATURED.map((id) => VENUES.find((v) => v.id === id)).filter(Boolean)

  const submit = (e) => {
    e.preventDefault()
    navigate(`/courts?area=${area}`)
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-band">
          {heroVideo ? (
            <video
              className="hero-video"
              src="/img/hero-vid.mp4"
              poster="/img/hero-vid-poster.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={-1}
              disablePictureInPicture
            />
          ) : (
            <img className="hero-poster" src="/img/hero-vid-poster.webp" alt="لاعب كورة في ملعب بدمياط" />
          )}
          <span className="hero-scrim" aria-hidden="true" />
          <span className="hero-glow" aria-hidden="true" />

          <div className="wrap hero-band-in">
            <span className="hero-kicker">
              <i />
              محافظة دمياط · ملاعب كورة 5×5 و7×7
            </span>

            <h1 className="hero-title">
              <span>الملعب جاهز.</span>
              <span><em>إنت بس اختار الوقت.</em></span>
            </h1>

            <p className="hero-lede">
              13 منطقة في محافظة دمياط، وملعبين في كل منطقة. شوف المواعيد الفاضية بالساعة،
              اختار اللي يناسبك، وتاخد كود تأكيد على طول.
            </p>

            <div className="hero-cta">
              <Link to="/courts" className="btn btn-lime btn-lg">
                احجز ملعب دلوقتي
                <Arrow width={18} height={18} />
              </Link>
              <Link to="/courts?area=zarqa" className="btn btn-line btn-lg">
                ملاعب الزرقا
              </Link>
            </div>

            <div className="hero-foot">
              <span>13 منطقة</span>
              <span>·</span>
              <span>26 ملعب</span>
              <span>·</span>
              <span>دفع عند الوصول</span>
            </div>
          </div>
        </div>

        <div className="hero-stats">
          <div className="wrap hero-stats-in">
            {STATS.map((s) => (
              <div className="hero-stat" key={s.label}>
                <Counter value={s.value} suffix={s.suffix} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Marquee
        items={['دمياط', 'دمياط الجديدة', 'رأس البر', 'عزبة البرج', 'الزرقا', 'فارسكور', 'كفر سعد', 'كفر البطيخ', 'ميت أبو غالب', 'الروضة', 'الشعراء', 'السنانية', 'شطا']}
      />

      <section className="section" id="courts">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <div>
                <span className="kicker">الملاعب</span>
                <h2>اختار ملعبك</h2>
                <p>ملعبين في كل منطقة — واحد 5 ضد 5 وواحد 7 ضد 7. كلهم بنفس السعر ونفس التجهيز.</p>
              </div>
              <div className="sec-head-side">
                <Link to="/courts" className="link-big">
                  كل الـ26 ملعب
                  <Arrow width={18} height={18} />
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="tickets">
            {featured.map((v, i) => (
              <Reveal key={v.id} delay={i * 80}>
                <Ticket venue={v} date={today.iso} index={i} />
              </Reveal>
            ))}
          </div>

          <div className="ticket-more">
            <Link to="/courts" className="btn btn-ghost">
              شوف كل الملاعب
              <Arrow width={17} height={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section how" id="how">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <div>
                <span className="kicker">إزاي تحجز</span>
                <h2>تلات خطوات وانت في الملعب</h2>
              </div>
              <div className="sec-head-side">
                <span className="muted">مفيش دفع أونلاين — تدفع في المكان.</span>
              </div>
            </div>
          </Reveal>

          <div className="steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <article className="step">
                  <span className="step-num">{s.n}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                  <span className="step-bar">
                    <i />
                  </span>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="how-cta">
            <Link to="/courts" className="btn btn-green btn-lg">
              ابدأ الحجز
              <Arrow width={18} height={18} />
            </Link>
            <span>الحجز بياخد أقل من دقيقة.</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <div>
                <span className="kicker">ليه CR7 كورة</span>
                <h2>كل حاجة جاهزة قبل ما توصل</h2>
              </div>
            </div>
          </Reveal>

          <div className="features">
            {FEATURES.map((f, i) => (
              <Reveal key={f.t} delay={i * 80}>
                <article className="feature">
                  <span className="feature-ico">
                    <f.icon width={22} height={22} />
                  </span>
                  <h3>{f.t}</h3>
                  <p>{f.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <div>
                <span className="kicker">المناطق</span>
                <h2>13 منطقة في دمياط</h2>
                <p>من رأس البر للزرقا، ومن عزبة البرج لكفر البطيخ — في ملعب قريب منك.</p>
              </div>
            </div>
          </Reveal>

          <div className="areas-grid">
            {AREAS.map((a, i) => (
              <Reveal key={a.id} delay={i * 30}>
                <Link to={`/courts?area=${a.id}`} className="area-chip">
                  {a.name}
                  <span>2</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap cta-in">
          <div>
            <h2>ملعبك مستنيك النهاردة</h2>
            <p>اختار المنطقة، شوف المواعيد الفاضية، واحجز في دقيقة. الساعة 200 جنيه في كل الملاعب.</p>
            <Link to="/courts" className="cta-phone">
              <Arrow width={18} height={18} />
              احجز دلوقتي
            </Link>
          </div>

          <form className="cta-form" onSubmit={submit}>
            <label>
              الاسم
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسمك بالكامل" autoComplete="name" />
            </label>
            <label>
              الموبايل
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
              />
            </label>
            <label>
              المنطقة
              <select value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="all">كل مناطق دمياط</option>
                {AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-green btn-lg btn-block" type="submit">
              شوف المواعيد
              <Arrow width={18} height={18} />
            </button>
            <small>بتوصل لصفحة المواعيد، وبعدها تأكد الحجز بكود.</small>
          </form>
        </div>
      </section>
    </div>
  )
}
