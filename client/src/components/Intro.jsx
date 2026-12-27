import { useEffect, useRef, useState } from 'react'

let played = false
const STEPS = ['run', 'mark', 'photo', 'line', 'out', 'off']

export default function Intro() {
  const [phase, setPhase] = useState(() => {
    if (typeof window === 'undefined') return 'off'
    if (played) return 'off'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'
    played = true
    return 'run'
  })
  const timers = useRef([])

  useEffect(() => {
    if (phase === 'off') return
    const mobile = window.matchMedia('(max-width: 720px)').matches
    const k = mobile ? 0.6 : 1
    timers.current = [
      setTimeout(() => setPhase('mark'), 300 * k),
      setTimeout(() => setPhase('photo'), 720 * k),
      setTimeout(() => setPhase('line'), 1140 * k),
      setTimeout(() => setPhase('out'), 1900 * k),
      setTimeout(() => setPhase('off'), 2450 * k),
      setTimeout(() => setPhase('off'), 3200),
    ]
    return () => timers.current.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    const locked = phase !== 'off' && phase !== 'out'
    document.body.classList.toggle('intro-lock', locked)
    return () => document.body.classList.remove('intro-lock')
  }, [phase])

  if (phase === 'off') return null

  const idx = STEPS.indexOf(phase)
  const cls = [
    'intro',
    `intro-${phase}`,
    idx >= 1 ? 'is-mark' : '',
    idx >= 2 ? 'is-photo' : '',
    idx >= 3 ? 'is-line' : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={cls} aria-hidden="true">
      <div className="intro-inner">
        <span className="intro-mark"><b>7</b></span>
        <span className="intro-word">CR7 كورة</span>
        <div className="intro-photo">
          <img src="/img/hero-cr7.webp?v=2" alt="" />
        </div>
        <span className="intro-line">ملعبك جاهز — احجز الساعة اللي تناسبك</span>
      </div>
      <span className="intro-sweep" />
    </div>
  )
}
