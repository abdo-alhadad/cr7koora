import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Intro from './components/Intro'
import { StoreProvider } from './store'
import Home from './pages/Home'
import Courts from './pages/Courts'
import CourtDetail from './pages/CourtDetail'
import Booking from './pages/Booking'
import Confirmation from './pages/Confirmation'

function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function PageFade({ children }) {
  const { pathname } = useLocation()
  return (
    <div className="page-anim" key={pathname}>
      {children}
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollTop />
        <Intro />
        <Layout>
          <PageFade>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courts" element={<Courts />} />
            <Route path="/court/:id" element={<CourtDetail />} />
            <Route path="/book" element={<Booking />} />
            <Route path="/confirmation/:code" element={<Confirmation />} />
            <Route path="*" element={<Home />} />
          </Routes>
          </PageFade>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  )
}
