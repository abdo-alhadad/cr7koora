export default function Marquee({ items, dark = false, speed = 34 }) {
  const row = [...items, ...items]
  return (
    <div className={`marquee ${dark ? 'marquee-dark' : ''}`} aria-hidden="true">
      <div className="marquee-track" style={{ animationDuration: `${speed}s` }}>
        {row.map((t, i) => (
          <span className="marquee-item" key={`${t}-${i}`}>
            {t}
            <i className="marquee-dot" />
          </span>
        ))}
      </div>
    </div>
  )
}
