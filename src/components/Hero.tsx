import { Info, Pause, Play, Star } from 'lucide-react'
import { Link } from 'react-router'
import { playable } from '../lib/library'
import type { Title } from '../lib/types'
import { useSlides } from '../lib/useSlides'
import { FavoriteButton, formatRating } from './Card'
import { Backdrop } from './Poster'

export function Hero({ items }: { items: Title[] }) {
  const { index, setIndex, playing, toggle, hold } = useSlides(items.length)
  const title = items[index]!
  const canPlay = playable[title.id]
  return (
    <section
      className="hero"
      aria-label="Phim nổi bật"
      {...hold}
    >
      <div className="hero-art">
        {items.map((item, i) => {
          // Chỉ tải ảnh đang xem và ảnh kế tiếp.
          const near = i === index || i === (index + 1) % items.length
          return (
            <div key={item.id} data-on={i === index || undefined}>
              {near && <Backdrop title={item} eager />}
            </div>
          )
        })}
      </div>
      <div className="hero-copy" key={title.id}>
        <h1 className={title.name.length > 24 ? 'long' : undefined}>{title.name}</h1>
        <p className="facts">
          {title.rating && (
            <span className="score">
              <Star aria-hidden /> {formatRating(title.rating)}
            </span>
          )}
          {[title.year, title.kind === 'tv' ? 'Phim bộ' : 'Phim lẻ', ...title.genres.slice(0, 2)].filter(Boolean).map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </p>
        <p className="overview">{title.overview}</p>
        <div className="actions">
          <Link className="button" to={`/phim/${title.id}${canPlay ? '?xem=1' : ''}`} viewTransition>
            {canPlay ? <Play aria-hidden /> : <Info aria-hidden />}
            {canPlay ? 'Xem phim' : 'Chi tiết phim'}
          </Link>
          <FavoriteButton title={title} labelled />
        </div>
      </div>
      <div className="hero-picks">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Xem giới thiệu ${item.name}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          >
            <Backdrop title={{ ...item, backdrop: item.backdrop?.replace('/w1280/', '/w300/') }} eager />
          </button>
        ))}
        <button
          type="button"
          className="hold"
          onClick={toggle}
          aria-label={playing ? 'Dừng tự chuyển phim' : 'Tự chuyển phim'}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
    </section>
  )
}
