import { Heart, Star } from 'lucide-react'
import { Link } from 'react-router'
import { getDetail } from '../lib/catalog'
import { toggleFavorite, useFavorites } from '../lib/favorites'
import { playable } from '../lib/library'
import type { Title } from '../lib/types'
import { prefetch } from '../lib/useQuery'
import { Poster } from './Poster'

export const formatRating = (value: number) => value.toLocaleString('vi', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function FavoriteButton({ title, labelled }: { title: Title; labelled?: boolean }) {
  const saved = useFavorites().some((item) => item.id === title.id)
  return (
    <button
      type="button"
      className={labelled ? 'button quiet favorite' : 'favorite round'}
      aria-pressed={saved}
      aria-label={labelled ? undefined : `Yêu thích ${title.name}`}
      onClick={() => toggleFavorite(title)}
    >
      <Heart aria-hidden />
      {labelled && (saved ? 'Đã lưu' : 'Yêu thích')}
    </button>
  )
}

export function Card({ title, rank }: { title: Title; rank?: number }) {
  const warm = () => void prefetch(`detail:${title.id}`, () => getDetail(title.id)).catch(() => {})
  return (
    <article className={rank ? 'card ranked' : 'card'}>
      {rank && (
        <span className="rank" aria-label={`Hạng ${rank}`}>
          {rank}
        </span>
      )}
      <div className="frame">
        <Link to={`/phim/${title.id}`} viewTransition onPointerEnter={warm} onFocus={warm} aria-label={title.name}>
          <Poster title={title} />
          {playable[title.id] ? (
            <span className="tag full">Xem trọn vẹn</span>
          ) : (
            title.rating && (
              <span className="tag">
                <Star aria-hidden /> {formatRating(title.rating)}
              </span>
            )
          )}
        </Link>
        <FavoriteButton title={title} />
      </div>
      <h3>
        <Link to={`/phim/${title.id}`} viewTransition tabIndex={-1}>
          {title.name}
        </Link>
      </h3>
      <p>{[title.year, title.genres[0]].filter(Boolean).join(', ')}</p>
    </article>
  )
}

export const Grid = ({ items }: { items: Title[] }) => (
  <div className="grid">
    {items.map((title) => (
      <Card key={title.id} title={title} />
    ))}
  </div>
)

export const GridSkeleton = ({ count = 12 }: { count?: number }) => (
  <div className="grid" aria-busy="true" aria-label="Đang tải phim">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="card">
        <div className="frame poster shimmer" />
      </div>
    ))}
  </div>
)
