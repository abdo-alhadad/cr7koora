const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const Arrow = (p) => (
  <svg {...base} {...p}>
    <path d="M19 12H5" />
    <path d="m12 5-7 7 7 7" />
  </svg>
)

export const Chevron = (p) => (
  <svg {...base} {...p}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const Star = (p) => (
  <svg {...base} fill="currentColor" stroke="none" {...p}>
    <path d="m12 3.6 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z" />
  </svg>
)

export const Pin = (p) => (
  <svg {...base} {...p}>
    <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
)

export const Clock = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M12 7.6V12l3 1.8" />
  </svg>
)

export const Check = (p) => (
  <svg {...base} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
)

export const Copy = (p) => (
  <svg {...base} {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2.6" />
    <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-6A3.5 3.5 0 0 0 3 6.5v6A2.5 2.5 0 0 0 5.5 15" />
  </svg>
)

export const Ball = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="M8.2 5.4c2.2 2 3.1 4.4 3.1 6.6 0 2.2-.9 4.6-3.1 6.6M15.8 5.4c-2.2 2-3.1 4.4-3.1 6.6 0 2.2.9 4.6 3.1 6.6" />
  </svg>
)

export const Court = (p) => (
  <svg {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 12h18M12 5v14" />
  </svg>
)

export const Bolt = (p) => (
  <svg {...base} {...p}>
    <path d="M13 3 5 14h5l-1 7 8-11h-5z" />
  </svg>
)

export const Users = (p) => (
  <svg {...base} {...p}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
    <path d="M16 6.2a3 3 0 0 1 0 5.6M17.5 14.9c2 .6 3.3 2.3 3.3 4.6" />
  </svg>
)

export const Chart = (p) => (
  <svg {...base} {...p}>
    <path d="M4 20V9M10 20V4M16 20v-7M22 20H2" />
  </svg>
)

export const Shield = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

export const Phone = (p) => (
  <svg {...base} {...p}>
    <path d="M6.4 3.2h2.7l1.4 3.9-2 1.3a11.4 11.4 0 0 0 5.1 5.1l1.3-2 3.9 1.4v2.7a2.2 2.2 0 0 1-2.4 2.2A15.9 15.9 0 0 1 4.2 5.6 2.2 2.2 0 0 1 6.4 3.2z" />
  </svg>
)

export const Whatsapp = (p) => (
  <svg {...base} {...p}>
    <path d="M20.2 11.6a8.2 8.2 0 0 1-12.2 7.2L3.8 20.2l1.4-4.1A8.2 8.2 0 1 1 20.2 11.6z" />
    <path d="M9.1 8.6c.3-.1.6 0 .8.3l.8 1.4c.1.2.1.5 0 .7l-.5.6c.5 1.1 1.4 2 2.5 2.5l.6-.5c.2-.1.5-.2.7-.1l1.4.8c.3.2.4.5.3.8-.3 1-1.3 1.6-2.3 1.5-2.6-.3-4.6-2.3-4.9-4.9-.1-1 .4-1.9 1.4-2.2z" />
  </svg>
)

export const Linkedin = (p) => (
  <svg {...base} {...p}>
    <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="3.4" />
    <path d="M7.6 10.4v6.2" />
    <circle cx="7.6" cy="7.7" r="1.05" />
    <path d="M11.6 16.6v-6.2" />
    <path d="M11.6 12.9c0-1.4 1-2.5 2.4-2.5s2.4 1.1 2.4 2.5v3.7" />
  </svg>
)
