import { Link } from 'react-router'
import { COUNTRIES, genresFor, yearLabel, yearOptions } from '../lib/taxonomy'
import type { Kind } from '../lib/types'

export type Facet = 'genre' | 'country' | 'year'

export const FACETS: Record<Facet, { label: string; param: string; options: (kind: Kind) => [string, string][] }> = {
  genre: { label: 'Thể loại', param: 'the-loai', options: (kind) => genresFor(kind).map((g) => [g.slug, g.label]) },
  country: { label: 'Quốc gia', param: 'quoc-gia', options: () => Object.entries(COUNTRIES) },
  year: { label: 'Năm', param: 'nam', options: () => yearOptions().map((y) => [y, yearLabel(y)]) },
}

export const KindSwitch = ({ kind, onChange }: { kind: Kind; onChange: (kind: Kind) => void }) => (
  <div className="segment" role="group" aria-label="Loại phim">
    <button type="button" aria-pressed={kind === 'movie'} onClick={() => onChange('movie')}>
      Phim lẻ
    </button>
    <button type="button" aria-pressed={kind === 'tv'} onClick={() => onChange('tv')}>
      Phim bộ
    </button>
  </div>
)

export function FacetLinks({ facet, kind }: { facet: Facet; kind: Kind }) {
  const { param, options } = FACETS[facet]
  return (
    <div className="links-grid">
      {options(kind).map(([value, label]) => (
        <Link key={value} to={`/kham-pha?${new URLSearchParams({ loai: kind, [param]: value })}`} viewTransition>
          {label}
        </Link>
      ))}
    </div>
  )
}
