export default function BallTrail() {
  return (
    <div className="balltrail" aria-hidden="true">
      <svg viewBox="0 0 900 520" className="balltrail-arc" preserveAspectRatio="none">
        <path
          d="M40 470C210 470 250 120 470 120s250 330 400 330"
          fill="none"
          stroke="rgba(246,243,234,.28)"
          strokeWidth="2"
          strokeDasharray="5 9"
          strokeLinecap="round"
        />
      </svg>
      <span className="ball">
        <span className="ball-shadow" />
      </span>
    </div>
  )
}
