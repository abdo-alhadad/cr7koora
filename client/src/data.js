export const CITY = { id: 'damietta', name: 'دمياط' }

export const PRICE = 200

export const PHONE = {
  local: '01019018111',
  display: '010 1901 8111',
  tel: '+201019018111',
  wa: '201019018111',
}

export const AREAS = [
  { id: 'damietta', name: 'دمياط', hint: 'وسط البلد' },
  { id: 'new', name: 'دمياط الجديدة', hint: 'المنطقة السابعة' },
  { id: 'ras-elbar', name: 'رأس البر', hint: 'اللسان' },
  { id: 'ezbet-elborg', name: 'عزبة البرج', hint: 'ميناء الصيد' },
  { id: 'zarqa', name: 'الزرقا', hint: 'كوبري الزرقا' },
  { id: 'faraskour', name: 'فارسكور', hint: 'كوبري فارسكور' },
  { id: 'kafr-saad', name: 'كفر سعد', hint: 'وسط كفر سعد' },
  { id: 'kafr-elbatikh', name: 'كفر البطيخ', hint: 'وسط كفر البطيخ' },
  { id: 'mit-abu-ghalib', name: 'ميت أبو غالب', hint: 'وسط البلد' },
  { id: 'rawda', name: 'الروضة', hint: 'وسط الروضة' },
  { id: 'shuara', name: 'الشعراء', hint: 'وسط الشعراء' },
  { id: 'sanania', name: 'السنانية', hint: 'وسط السنانية' },
  { id: 'shatta', name: 'شطا', hint: 'وسط شطا' },
]

export const FORMATS = [
  { id: '5x5', label: '5 ضد 5' },
  { id: '7x7', label: '7 ضد 7' },
]

export function formatLabel(id) {
  return FORMATS.find((f) => f.id === id)?.label || id
}

export const OWNER_NAME = 'عبد الرحمن محمد'

export const VENUES = [
  {
    id: 'damietta-nile',
    areaId: 'damietta',
    name: 'ملاعب النيل',
    area: 'دمياط',
    address: 'كورنيش النيل، وسط البلد، دمياط',
    img: '/img/koora-night.webp',
    rating: 4.8,
    reviews: 164,
    type: 'خارجي',
    open: '2 م — 1 ص',
    tags: ['نجيل صناعي', 'كشافات', 'مواقف', 'بوفيه'],
    courts: [
      { id: 'p1', name: 'ملعب النجوم', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'الملعب الكبير', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'على الكورنيش مباشرة، أقرب حجز لأي حد في وسط دمياط.',
  },
  {
    id: 'newdamietta-arena',
    areaId: 'new',
    name: 'دلتا أرينا',
    area: 'دمياط الجديدة',
    address: 'المنطقة السابعة، دمياط الجديدة',
    img: '/img/koora-grass.webp',
    rating: 4.9,
    reviews: 212,
    type: 'خارجي',
    open: '2 م — 1 ص',
    tags: ['نجيل صناعي', 'كشافات', 'غرف ملابس', 'مواقف'],
    courts: [
      { id: 'p1', name: 'ملعب دلتا', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الأكاديمية', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'أحسن أرضية في دمياط الجديدة، وملعب 7×7 واسع للماتشات.',
  },
  {
    id: 'raselbar-sea',
    areaId: 'ras-elbar',
    name: 'ملاعب رأس البر',
    area: 'رأس البر',
    address: 'كورنيش رأس البر، ناحية اللسان',
    img: '/img/koora-corniche.webp',
    rating: 4.6,
    reviews: 98,
    type: 'خارجي',
    open: '3 م — 12 ص',
    tags: ['هوا بحري', 'نجيل صناعي', 'كشافات'],
    courts: [
      { id: 'p1', name: 'ملعب اللسان', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب السلام', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'الجو هنا أحلى بعد المغرب، والملعبين جانب بعض.',
  },
  {
    id: 'ezbet-elborg',
    areaId: 'ezbet-elborg',
    name: 'ملاعب البرج',
    area: 'عزبة البرج',
    address: 'ناحية ميناء الصيد، عزبة البرج، دمياط',
    img: '/img/koora-town.webp',
    rating: 4.5,
    reviews: 71,
    type: 'خارجي',
    open: '3 م — 12 ص',
    tags: ['نجيل صناعي', 'كشافات', 'مواقف'],
    courts: [
      { id: 'p1', name: 'ملعب البرج', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الأصيل', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'قريب من الميناء، بيبقى فاضي أكتر في الصبح.',
  },
  {
    id: 'zarqa-pitches',
    areaId: 'zarqa',
    name: 'ملاعب الزرقا',
    area: 'الزرقا',
    address: 'ناحية كوبري الزرقا، الزرقا، دمياط',
    img: '/img/koora-action.webp',
    rating: 4.7,
    reviews: 133,
    type: 'خارجي',
    open: '3 م — 12 ص',
    tags: ['نجيل صناعي', 'كشافات', 'مواقف'],
    courts: [
      { id: 'p1', name: 'ملعب الزرقا', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الفرسان', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'ملعبين جانب بعض، ينفعوا لماتش بين أصحابك على طول.',
  },
  {
    id: 'faraskour-pitches',
    areaId: 'faraskour',
    name: 'ملاعب فارسكور',
    area: 'فارسكور',
    address: 'ناحية كوبري فارسكور، فارسكور، دمياط',
    img: '/img/koora-night.webp',
    rating: 4.4,
    reviews: 59,
    type: 'خارجي',
    open: '4 م — 11 م',
    tags: ['نجيل صناعي', 'كشافات', 'تأجير أحذية'],
    courts: [
      { id: 'p1', name: 'ملعب الفارس', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الميدان', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'أقرب مكان للعيبة فارسكور، وفيه تأجير أحذية.',
  },
  {
    id: 'kafrsaad-pitches',
    areaId: 'kafr-saad',
    name: 'ملاعب كفر سعد',
    area: 'كفر سعد',
    address: 'وسط كفر سعد، دمياط',
    img: '/img/koora-grass.webp',
    rating: 4.6,
    reviews: 87,
    type: 'خارجي',
    open: '3 م — 12 ص',
    tags: ['نجيل صناعي', 'كشافات', 'بوفيه'],
    courts: [
      { id: 'p1', name: 'ملعب الشباب', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب السلام', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'ملعبين بنجيل صناعي جديد، والبوفيه شغال للساعة المتأخرة.',
  },
  {
    id: 'kafrelbatikh-pitches',
    areaId: 'kafr-elbatikh',
    name: 'ملاعب كفر البطيخ',
    area: 'كفر البطيخ',
    address: 'وسط كفر البطيخ، دمياط',
    img: '/img/koora-town.webp',
    rating: 4.5,
    reviews: 64,
    type: 'خارجي',
    open: '4 م — 11 م',
    tags: ['نجيل صناعي', 'كشافات'],
    courts: [
      { id: 'p1', name: 'ملعب البطيخ', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الأمل', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'أسهل حجز في كفر البطيخ، والكشافات قوية بعد 8 بالليل.',
  },
  {
    id: 'mitabughalib-pitches',
    areaId: 'mit-abu-ghalib',
    name: 'ملاعب ميت أبو غالب',
    area: 'ميت أبو غالب',
    address: 'وسط ميت أبو غالب، دمياط',
    img: '/img/koora-action.webp',
    rating: 4.4,
    reviews: 48,
    type: 'خارجي',
    open: '4 م — 11 م',
    tags: ['نجيل صناعي', 'كشافات', 'مواقف'],
    courts: [
      { id: 'p1', name: 'ملعب ميت أبو غالب', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب النجوم', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'ملعبين هاديين، أحسن وقت فيهم قبل المغرب.',
  },
  {
    id: 'rawda-pitches',
    areaId: 'rawda',
    name: 'ملاعب الروضة',
    area: 'الروضة',
    address: 'وسط الروضة، دمياط',
    img: '/img/koora-corniche.webp',
    rating: 4.5,
    reviews: 52,
    type: 'خارجي',
    open: '3 م — 12 ص',
    tags: ['نجيل صناعي', 'كشافات', 'مواقف'],
    courts: [
      { id: 'p1', name: 'ملعب الروضة', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الفرسان', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'قريب من الطريق الرئيسي، سهل توصل له بالعربية.',
  },
  {
    id: 'shuara-pitches',
    areaId: 'shuara',
    name: 'ملاعب الشعراء',
    area: 'الشعراء',
    address: 'وسط الشعراء، دمياط',
    img: '/img/koora-grass.webp',
    rating: 4.3,
    reviews: 39,
    type: 'خارجي',
    open: '4 م — 11 م',
    tags: ['نجيل صناعي', 'كشافات'],
    courts: [
      { id: 'p1', name: 'ملعب الشعراء', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الميدان', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'ملعبين جداد، والكشافات اتظبطت الشهر ده.',
  },
  {
    id: 'sanania-pitches',
    areaId: 'sanania',
    name: 'ملاعب السنانية',
    area: 'السنانية',
    address: 'وسط السنانية، دمياط',
    img: '/img/koora-night.webp',
    rating: 4.6,
    reviews: 77,
    type: 'خارجي',
    open: '3 م — 12 ص',
    tags: ['نجيل صناعي', 'كشافات', 'بوفيه'],
    courts: [
      { id: 'p1', name: 'ملعب السنانية', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب الأصيل', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'قريب من دمياط الجديدة، بيناسب الفرق اللي جاية من الاتنين.',
  },
  {
    id: 'shatta-pitches',
    areaId: 'shatta',
    name: 'ملاعب شطا',
    area: 'شطا',
    address: 'وسط شطا، دمياط',
    img: '/img/koora-town.webp',
    rating: 4.4,
    reviews: 45,
    type: 'خارجي',
    open: '4 م — 11 م',
    tags: ['نجيل صناعي', 'كشافات', 'مواقف'],
    courts: [
      { id: 'p1', name: 'ملعب شطا', format: '5x5', day: PRICE, night: PRICE },
      { id: 'p2', name: 'ملعب النخيل', format: '7x7', day: PRICE, night: PRICE },
    ],
    note: 'ملعبين على أرض مستوية، مناسبين للتدريب.',
  },
]

export function mapLink(venue) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.address)}`
}

export const HOURS = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23]

const AR_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت']
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

export function nextDays(count = 7) {
  const out = []
  const base = new Date()
  base.setHours(0, 0, 0, 0)
  for (let i = 0; i < count; i++) {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    out.push({
      iso: isoDate(d),
      weekday: AR_DAYS[d.getDay()],
      day: d.getDate(),
      month: AR_MONTHS[d.getMonth()],
      isToday: i === 0,
      isTomorrow: i === 1,
    })
  }
  return out
}

export function isoDate(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return `${AR_DAYS[date.getDay()]} ${d} ${AR_MONTHS[m - 1]}`
}

export function timeLabel(h) {
  const hour = h % 24
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  const suffix = hour < 12 ? 'ص' : 'م'
  return `${h12}:00 ${suffix}`
}

export function money(n) {
  return `${n.toLocaleString('en-US')} ج.م`
}

export function isPrime() {
  return false
}

export function priceFor() {
  return PRICE
}

export function priceFrom() {
  return PRICE
}

export function venueFormats(venue) {
  return [...new Set(venue.courts.map((c) => c.format))]
}

export function getVenue(id) {
  return VENUES.find((v) => v.id === id)
}

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 16
  h = Math.imul(h, 0x7feb352d)
  h ^= h >>> 15
  h = Math.imul(h, 0x846ca68b)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function density(h) {
  if (h <= 15) return 0.18
  if (h <= 17) return 0.38
  if (h <= 21) return 0.82
  if (h === 22) return 0.6
  return 0.4
}

export function isTaken(venueId, courtId, iso, hour) {
  return hash(`${venueId}|${courtId}|${iso}|${hour}`) < density(hour)
}

const NAMES = [OWNER_NAME]

export function codeFor(seed) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  let n = Math.floor(hash(seed) * 1e9)
  for (let i = 0; i < 5; i++) {
    s += chars[n % chars.length]
    n = Math.floor(n / chars.length) + 7
  }
  return `CR7-${s}`
}

export function seedBookings(venue, iso) {
  const out = []
  venue.courts.forEach((court) => {
    let h = HOURS[0]
    while (h <= HOURS[HOURS.length - 1]) {
      if (isTaken(venue.id, court.id, iso, h)) {
        let len = 1
        while (
          len < 3 &&
          isTaken(venue.id, court.id, iso, h + len) &&
          HOURS.includes(h + len)
        ) {
          len++
        }
        const seed = `${venue.id}${court.id}${iso}${h}`
        const r = hash(seed)
        out.push({
          code: codeFor(seed),
          venueId: venue.id,
          courtId: court.id,
          courtName: court.name,
          format: court.format,
          date: iso,
          start: h,
          hours: len,
          name: NAMES[Math.floor(r * NAMES.length) % NAMES.length],
          phone: '',
          total: len * PRICE,
          status: 'مؤكد',
          source: 'seed',
        })
        h += len
      } else {
        h += 1
      }
    }
  })
  return out.sort((a, b) => a.start - b.start)
}

const cairoFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hour12: false,
})

export function cairoNow(date = new Date()) {
  const parts = cairoFormatter.formatToParts(date)
  const value = (type) => parts.find((part) => part.type === type).value
  return {
    iso: `${value('year')}-${value('month')}-${value('day')}`,
    hour: Number(value('hour')) % 24,
  }
}

export function isPastHour(iso, hour, date = new Date()) {
  const current = cairoNow(date)
  if (iso < current.iso) return true
  if (iso > current.iso) return false
  return hour <= current.hour
}

export function nextFree(venue, iso) {
  for (const court of venue.courts) {
    for (const h of HOURS) {
      if (isPastHour(iso, h)) continue
      if (!isTaken(venue.id, court.id, iso, h)) return { court, hour: h }
    }
  }
  return null
}

export function freeCount(venue, iso) {
  let n = 0
  venue.courts.forEach((c) => {
    HOURS.forEach((h) => {
      if (isPastHour(iso, h)) return
      if (!isTaken(venue.id, c.id, iso, h)) n++
    })
  })
  return n
}
