import { ChevronRight, Pause, Play } from 'lucide-react'
import { Link } from 'react-router'
import { playable } from '../lib/library'
import { useAmbient } from '../lib/look'
import type { Title } from '../lib/types'
import { SLIDE_SECONDS, useSlides } from '../lib/useSlides'
import { FavoriteButton, formatRating } from './Card'
import { Backdrop, Poster } from './Poster'

const Stars = ({ rating }: { rating: number }) => (
  <p className="stars" aria-label={`Điểm ${formatRating(rating)} trên 10`}>
    Điểm
    <span aria-hidden>
      ★★★★★<i style={{ width: `${rating * 10}%` }}>★★★★★</i>
    </span>
    <b>{formatRating(rating)}</b>
  </p>
)

export function CinemaHero({ items, strip }: { items: Title[]; strip: Title[] }) {
  const { index, setIndex, playing, running, toggle, hold } = useSlides(items.length)
  const title = items[index]!
  const canPlay = playable[title.id]
  useAmbient(title)

  return (
    <section className="hero cinema-hero" aria-label="Phim nổi bật" {...hold}>
      <div className="hero-art">
        {items.map((item, i) => (
          <div key={item.id} data-on={i === index || undefined}>
            {(i === index || i === (index + 1) % items.length) && <Backdrop title={item} eager />}
          </div>
        ))}
      </div>

      <div className="slides" style={{ '--seconds': `${SLIDE_SECONDS}s` } as React.CSSProperties}>
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Xem giới thiệu ${item.name}`}
            aria-current={i === index}
            data-running={(i === index && running) || undefined}
            onClick={() => setIndex(i)}
          >
            <svg viewBox="0 0 28 28" aria-hidden>
              <circle className="ring" cx="14" cy="14" r="12" pathLength="1" />
              <circle className="dot" cx="14" cy="14" r="3.5" />
            </svg>
          </button>
        ))}
        <button type="button" onClick={toggle} aria-label={playing ? 'Dừng tự chuyển phim' : 'Tự chuyển phim'}>
          {playing ? <Pause /> : <Play />}
        </button>
      </div>

      <div className="hero-copy" key={title.id}>
        <h1 className={title.name.length > 20 ? 'long' : undefined}>{title.name}</h1>
        <p className="overview">{title.overview}</p>
        {title.rating && <Stars rating={title.rating} />}
        <p className="facts">
          {[title.year, title.kind === 'tv' ? 'Phim bộ' : 'Phim lẻ', ...title.genres.slice(0, 2)].filter(Boolean).map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </p>
        <div className="actions">
          <Link className="play-pill" to={`/phim/${title.id}${canPlay ? '?xem=1' : ''}`} viewTransition>
            {canPlay ? 'Xem phim' : 'Chi tiết'}
            <span>{canPlay ? <Play aria-hidden /> : <ChevronRight aria-hidden />}</span>
          </Link>
          <FavoriteButton title={title} labelled />
        </div>
      </div>

      <div className="strip" role="group" aria-label="Gợi ý thêm">
        {strip.map((item) => (
          <Link key={item.id} to={`/phim/${item.id}`} viewTransition>
            <Poster title={item} bare />
            <span>
              <b>{item.name}</b>
              <small>{item.genres.slice(0, 2).join(', ')}</small>
              <em>
                Xem thêm <ChevronRight aria-hidden />
              </em>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
