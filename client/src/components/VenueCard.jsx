import { Link } from 'react-router-dom'
import { Arrow, Pin, Star, Clock } from './Icons'
import { money, nextFree, timeLabel, freeCount, PRICE, formatLabel } from '../data'

export default function VenueCard({ venue, date, delay = 0 }) {
  const free = nextFree(venue, date)
  const count = freeCount(venue, date)

  return (
    <article className="vcard" style={{ transitionDelay: `${delay}ms` }}>
      <Link to={`/court/${venue.id}?date=${date}`} className="vcard-media">
        <img src={venue.img} alt={`ملعب كورة ${venue.name} — ${venue.area}`} loading="lazy" />
        <span className="vcard-type">{venue.type}</span>
        <span className="vcard-price">
          {money(PRICE)}
          <i>/ ساعة</i>
        </span>
      </Link>

      <div className="vcard-body">
        <div className="vcard-top">
          <h3>{venue.name}</h3>
          <span className="rating">
            <Star width={15} height={15} />
            {venue.rating}
            <i>({venue.reviews})</i>
          </span>
        </div>

        <p className="vcard-area">
          <Pin width={16} height={16} />
          {venue.area}
          <span className="dot-sep" />
          {venue.courts.length} ملاعب
        </p>

        <div className="vcard-tags">
          {venue.courts.map((c) => (
            <span key={c.id}>{formatLabel(c.format)}</span>
          ))}
          {venue.tags.slice(0, 2).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        <div className="vcard-foot">
          <span className="nextfree">
            <Clock width={15} height={15} />
            {free ? (
              <>
                أقرب فاضي الساعة <b dir="ltr">{timeLabel(free.hour).replace(':00', '')}</b>
              </>
            ) : (
              'مفيش مواعيد فاضية النهاردة'
            )}
            <em>· {count} موعد فاضي</em>
          </span>
          <Link to={`/court/${venue.id}?date=${date}`} className="vcard-link">
            اختار موعد
            <Arrow width={17} height={17} />
          </Link>
        </div>
      </div>
    </article>
  )
}
