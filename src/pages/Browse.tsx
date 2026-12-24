import { X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Message } from '../components/Message'
import { Pager } from '../components/Pager'
import { getDiscover } from '../lib/catalog'
import { COUNTRIES, genresFor, yearLabel, yearOptions, yearRange } from '../lib/taxonomy'
import type { Filters } from '../lib/types'
import { useTitle } from '../lib/useTitle'

const SORTS = { popular: 'Nổi bật nhất', newest: 'Mới nhất', oldest: 'Cũ nhất', rating: 'Điểm cao nhất', name: 'Tên A đến Z' }
const YEARS = yearOptions()

export function Browse() {
  const [params, setParams] = useSearchParams()
  const kind = params.get('loai') === 'tv' ? 'tv' : 'movie'
  const genres = genresFor(kind)
  const genre = params.get('the-loai') ?? ''
  const year = params.get('nam') ?? ''
  const country = params.get('quoc-gia') ?? ''
  const sort = params.get('sap-xep') ?? ''
  const filters: Filters = {
    kind,
    genre: genres.some((g) => g.slug === genre) ? genre : '',
    country: country in COUNTRIES ? country : '',
    year: yearRange(year) ? year : '',
    keyword: /^[a-z0-9-]+$/.test(params.get('tu-khoa') ?? '') ? params.get('tu-khoa')! : '',
    sort: sort in SORTS ? (sort as Filters['sort']) : 'popular',
  }
  const set = (name: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const clear = () => setParams({ loai: kind }, { replace: true, preventScrollReset: true })
  const heading = kind === 'tv' ? 'Phim bộ' : 'Phim lẻ'
  const key = `discover:${Object.values(filters).join('|')}`
  const filtered = filters.genre || filters.country || filters.year || filters.keyword
  useTitle(heading)

  const other = new URLSearchParams(params)
  other.set('loai', kind === 'tv' ? 'movie' : 'tv')

  return (
    <div className="page">
      <div className="page-head">
        <h1>{heading}</h1>
        <Link to={`/kham-pha?${other}`} className="button quiet" viewTransition>
          Chuyển sang {kind === 'tv' ? 'phim lẻ' : 'phim bộ'}
        </Link>
      </div>
      <div className="chips" role="group" aria-label="Thể loại">
        <button type="button" aria-pressed={!filters.genre} onClick={() => set('the-loai', '')}>
          Tất cả
        </button>
        {genres.map((g) => (
          <button
            key={g.slug}
            type="button"
            aria-pressed={filters.genre === g.slug}
            onClick={() => set('the-loai', filters.genre === g.slug ? '' : g.slug)}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="selects">
        <label>
          Quốc gia
          <select id="loc-quoc-gia" value={filters.country} onChange={(e) => set('quoc-gia', e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(COUNTRIES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Năm
          <select id="loc-nam" value={filters.year} onChange={(e) => set('nam', e.target.value)}>
            <option value="">Tất cả</option>
            {filters.year && !YEARS.includes(filters.year) && (
              <option value={filters.year}>{yearLabel(filters.year)}</option>
            )}
            {YEARS.map((value) => (
              <option key={value} value={value}>
                {yearLabel(value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sắp xếp
          <select
            id="loc-sap-xep"
            value={filters.sort}
            onChange={(e) => set('sap-xep', e.target.value === 'popular' ? '' : e.target.value)}
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {filters.keyword && (
          <p className="keyword">
            Từ khóa: <b>{params.get('ten') || filters.keyword}</b>
          </p>
        )}
        {filtered && (
          <button type="button" className="clear" onClick={clear}>
            <X aria-hidden /> Bỏ lọc
          </button>
        )}
      </div>
      <Pager
        key={key}
        cacheKey={key}
        load={(page) => getDiscover(filters, page)}
        empty={
          <Message title="Chưa có phim khớp bộ lọc" text="Thử bỏ bớt điều kiện để thấy nhiều phim hơn.">
            <button type="button" className="button" onClick={clear}>
              Bỏ hết bộ lọc
            </button>
          </Message>
        }
      />
    </div>
  )
}
