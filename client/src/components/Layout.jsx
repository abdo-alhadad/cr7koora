import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Arrow, Linkedin, Whatsapp } from './Icons'
import { AREAS, PHONE } from '../data'

function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(y > 24)
      setHidden(y > 300 && y > last)
      setProgress(max > 0 ? Math.min(y / max, 1) : 0)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`hdr ${hidden && !open ? 'is-hidden' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
      <span className="hdr-progress" style={{ width: `${progress * 100}%` }} aria-hidden="true" />

      <div className="wrap hdr-in">
        <Link to="/" className="brand" aria-label="CR7 كورة — الرئيسية">
          <span className="brand-mark" aria-hidden="true">7</span>
          <span className="brand-txt">
            <b>CR7 كورة</b>
            <i>CR7 KOORA</i>
          </span>
        </Link>

        <nav className={`nav ${open ? 'is-open' : ''}`}>
          <NavLink to="/" end>الرئيسية</NavLink>
          <NavLink to="/courts">الملاعب</NavLink>
          <Link to="/#how">إزاي تحجز</Link>
          <Link to="/courts" className="btn btn-green nav-cta">احجز ملعب</Link>
        </nav>

        <div className="hdr-right">
          <Link to="/courts" className="btn btn-green hdr-cta">احجز ملعب</Link>
          <button
            className="burger"
            aria-label="القائمة"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div className="ftr-brand">
          <span className="brand-mark" aria-hidden="true">7</span>
          <div>
            <b>CR7 كورة</b>
            <p>حجز ملاعب الكورة في محافظة دمياط — 13 منطقة، وملعبين في كل منطقة.</p>
          </div>
        </div>

        <div className="ftr-col">
          <h4>مناطق</h4>
          {AREAS.slice(0, 4).map((a) => (
            <Link key={a.id} to={`/courts?area=${a.id}`}>{a.name}</Link>
          ))}
          <Link to="/courts">كل المناطق</Link>
        </div>

        <div className="ftr-col">
          <h4>الحجز</h4>
          <Link to="/courts">المواعيد الفاضية</Link>
          <Link to="/#how">إزاي تحجز</Link>
          <Link to="/#courts">الملاعب</Link>
          <Link to="/courts" className="ftr-book">احجز دلوقتي</Link>
        </div>

        <div className="ftr-col ftr-contact">
          <h4>تواصل</h4>
          <a className="ftr-wa" href={`https://wa.me/${PHONE.wa}`} target="_blank" rel="noreferrer">
            <Whatsapp width={16} height={16} />
            واتساب
          </a>
          <a className="ftr-li" href="https://www.linkedin.com/in/abdo-al-hadad-a4734038a" target="_blank" rel="noreferrer">
            <Linkedin width={16} height={16} />
            لينكد إن
          </a>
          <span>ملاعب CR7 كورة — دمياط والزرقا</span>
          <span>الدفع عند الوصول</span>
        </div>
      </div>

      <div className="wrap ftr-bottom">
        <span className="ftr-meta">
          <span>© 2026 CR7 كورة. كل الحقوق محفوظة.</span>
          <Link to="/admin" className="ftr-admin">لوحة التحكم</Link>
        </span>
        <span className="credit">
          Designed &amp; developed by Eng. Abdelrahman Al-Hadad
          <Link to="/courts" className="ftr-arrow" aria-label="ابدأ الحجز">
            <Arrow width={16} height={16} />
          </Link>
        </span>
      </div>

      <div className="ftr-mark" aria-hidden="true">CR7 كورة</div>
    </footer>
  )
}

export default function Layout({ children }) {
  return (
    <>
      <Header />
      <main className="page">{children}</main>
      <Footer />
    </>
  )
}
