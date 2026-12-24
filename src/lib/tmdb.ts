import type { ListSlug } from './lists'
import type { Lookup } from './lookup'
import { GENRES, genreLabel, yearRange } from './taxonomy'
import type { Filters, HomeData, Kind, Page, Provider, Title, TitleDetail } from './types'

const IMAGES = 'https://image.tmdb.org/t/p'
const image = (size: string, path?: string | null) => (path ? `${IMAGES}/${size}${path}` : undefined)

export class ApiError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

type Params = Record<string, string | number | undefined>

async function get<T>(path: string, params: Params = {}): Promise<T> {
  const query = new URLSearchParams({ path })
  for (const [name, value] of Object.entries(params))
    if (value !== undefined && value !== '') query.set(name, String(value))
  const response = await fetch(`/api/tmdb?${query}`)
  const isJson = response.headers.get('content-type')?.includes('application/json')
  // Máy chủ tĩnh (vite preview) không có /api, coi như chưa cấu hình khoá.
  if (!isJson) throw new ApiError('no_key')
  const body = await response.json()
  if (!response.ok) throw new ApiError(body.error ?? 'upstream')
  return body
}

interface RawTitle {
  id: number
  media_type?: string
  title?: string
  name?: string
  original_title?: string
  original_name?: string
  release_date?: string
  first_air_date?: string
  overview?: string
  poster_path?: string | null
  backdrop_path?: string | null
  vote_average?: number
  vote_count?: number
  genre_ids?: number[]
}

interface RawPage {
  results: RawTitle[]
  page: number
  total_pages: number
}

interface RawProvider {
  provider_name: string
  logo_path?: string
}

interface RawDetail extends RawTitle {
  tagline?: string
  runtime?: number
  episode_run_time?: number[]
  genres?: { id: number; name: string }[]
  origin_country?: string[]
  number_of_seasons?: number
  number_of_episodes?: number
  created_by?: { name: string }[]
  credits?: {
    cast: { name: string; character?: string; profile_path?: string | null }[]
    crew: { name: string; job: string }[]
  }
  videos?: { results: { key: string; site: string; type: string; official: boolean; iso_639_1: string }[] }
  recommendations?: RawPage
  images?: Record<'backdrops' | 'posters', { file_path: string }[]>
  keywords?: Partial<Record<'keywords' | 'results', { id: number; name: string }[]>>
  external_ids?: { imdb_id?: string | null }
  translations?: { translations: { iso_639_1: string; data: { overview?: string } }[] }
  'watch/providers'?: {
    results: Record<
      string,
      { link?: string } & Partial<Record<'flatrate' | 'free' | 'ads' | 'rent' | 'buy', RawProvider[]>>
    >
  }
}

export function toTitle(raw: RawTitle, fallback: Kind): Title {
  const kind = raw.media_type === 'movie' || raw.media_type === 'tv' ? raw.media_type : fallback
  const year = Number((raw.release_date || raw.first_air_date || '').slice(0, 4))
  return {
    id: `${kind}-${raw.id}`,
    kind,
    name: raw.title ?? raw.name ?? 'Chưa có tên',
    originalName: raw.original_title ?? raw.original_name ?? '',
    year: year || undefined,
    overview: raw.overview ?? '',
    poster: image('w342', raw.poster_path),
    backdrop: image('w1280', raw.backdrop_path),
    rating: raw.vote_count && raw.vote_average ? raw.vote_average : undefined,
    genres: (raw.genre_ids ?? []).flatMap((id) => genreLabel(kind, id) ?? []),
  }
}

const toPage = (raw: RawPage, kind: Kind): Page => ({
  items: raw.results
    .filter((item) => item.media_type !== 'person')
    .map((item) => toTitle(item, kind)),
  page: raw.page,
  // TMDB chỉ cho lật tối đa 500 trang.
  totalPages: Math.min(raw.total_pages, 500),
})

export function toDetail(raw: RawDetail, kind: Kind): TitleDetail {
  const english = raw.translations?.translations.find((t) => t.iso_639_1 === 'en')?.data.overview
  const trailers = (raw.videos?.results ?? []).filter(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
  )
  const score = (v: (typeof trailers)[number]) =>
    (v.type === 'Trailer' ? 4 : 0) + (v.official ? 2 : 0) + (v.iso_639_1 === 'vi' ? 1 : 0)
  trailers.sort((a, b) => score(b) - score(a))

  const region = raw['watch/providers']?.results.VN
  const providers = new Map<string, Provider>()
  const add = (list: RawProvider[] | undefined, type: Provider['type']) =>
    list?.forEach((p) => {
      if (!providers.has(p.provider_name))
        providers.set(p.provider_name, { name: p.provider_name, logo: image('w92', p.logo_path), type })
    })
  add(region?.flatrate, 'Gói thuê bao')
  add(region?.free, 'Miễn phí')
  add(region?.ads, 'Miễn phí')
  add(region?.rent, 'Thuê')
  add(region?.buy, 'Mua')

  const title = toTitle(raw, kind)
  return {
    ...title,
    overview: title.overview || english || '',
    poster: image('w500', raw.poster_path),
    genres: (raw.genres ?? []).map((g) => genreLabel(kind, g.id) ?? g.name.replace(/^Phim /, '')),
    tagline: raw.tagline || undefined,
    runtime: raw.runtime || raw.episode_run_time?.[0] || undefined,
    countries: raw.origin_country ?? [],
    directors:
      kind === 'tv'
        ? (raw.created_by ?? []).map((p) => p.name)
        : (raw.credits?.crew ?? []).filter((p) => p.job === 'Director').map((p) => p.name),
    cast: (raw.credits?.cast ?? []).slice(0, 14).map((p) => ({
      name: p.name,
      role: p.character ?? '',
      photo: image('w185', p.profile_path),
    })),
    seasons: raw.number_of_seasons,
    episodes: raw.number_of_episodes,
    trailer: trailers[0]?.key,
    images: [
      ...(raw.images?.backdrops ?? []).slice(0, 12).map((i) => ({ thumb: image('w780', i.file_path)!, full: image('w1280', i.file_path)! })),
      ...(raw.images?.posters ?? []).slice(0, 6).map((i) => ({ thumb: image('w342', i.file_path)!, full: image('w780', i.file_path)! })),
    ],
    keywords: (raw.keywords?.keywords ?? raw.keywords?.results ?? []).map((k) => ({ id: String(k.id), name: k.name })),
    imdb: raw.external_ids?.imdb_id || undefined,
    providers: [...providers.values()],
    providersLink: region?.link,
    similar: raw.recommendations ? toPage(raw.recommendations, kind).items : [],
  }
}

export function discoverParams(filters: Filters, page: number, today = new Date()): Params {
  const { kind } = filters
  const dateField = kind === 'movie' ? 'primary_release_date' : 'first_air_date'
  const range = yearRange(filters.year)
  const now = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  let until = range && `${range[1]}-12-31`
  if (filters.sort !== 'popular' && (!until || until > now)) until = now
  return {
    page,
    with_genres: GENRES.find((g) => g.slug === filters.genre)?.[kind],
    with_origin_country: filters.country,
    with_keywords: filters.keyword,
    sort_by: {
      popular: 'popularity.desc',
      newest: `${dateField}.desc`,
      oldest: `${dateField}.asc`,
      name: kind === 'movie' ? 'title.asc' : 'name.asc',
      rating: 'vote_average.desc',
    }[filters.sort],
    // Phim ít lượt chấm hay có điểm 10 ảo, nên chỉ xếp hạng phim đủ lượt.
    'vote_count.gte': { popular: undefined, newest: 3, oldest: 20, name: 50, rating: filters.country && filters.country !== 'US' ? 40 : 200 }[
      filters.sort
    ],
    [`${dateField}.gte`]: range && `${range[0]}-01-01`,
    [`${dateField}.lte`]: until,
  }
}

export async function discover(filters: Filters, page: number): Promise<Page> {
  const raw = await get<RawPage>(`/discover/${filters.kind}`, discoverParams(filters, page))
  return toPage(raw, filters.kind)
}

export const search = async (query: string, page: number): Promise<Page> =>
  toPage(await get<RawPage>('/search/multi', { query, page }), 'movie')

const LIST_PATHS: Record<ListSlug, { path: string; kind: Kind; region?: string }> = {
  'thinh-hanh': { path: '/trending/all/week', kind: 'movie' },
  'dang-chieu': { path: '/movie/now_playing', kind: 'movie', region: 'VN' },
  'sap-chieu': { path: '/movie/upcoming', kind: 'movie', region: 'VN' },
  'tap-moi': { path: '/tv/airing_today', kind: 'tv' },
  'dang-phat': { path: '/tv/on_the_air', kind: 'tv' },
  'phim-le-hay': { path: '/movie/top_rated', kind: 'movie' },
  'phim-bo-hay': { path: '/tv/top_rated', kind: 'tv' },
}

export async function list(slug: ListSlug, page: number): Promise<Page> {
  const { path, kind, region } = LIST_PATHS[slug]
  return toPage(await get<RawPage>(path, { page, region }), kind)
}

/** Tìm đúng một phim theo mã IMDb hoặc TMDB. */
export async function lookup(query: Lookup): Promise<Page> {
  let items: Title[]
  if ('imdb' in query) {
    const raw = await get<Record<'movie_results' | 'tv_results', RawTitle[]>>(`/find/${query.imdb}`, {
      external_source: 'imdb_id',
    })
    items = [...raw.movie_results.map((t) => toTitle(t, 'movie')), ...raw.tv_results.map((t) => toTitle(t, 'tv'))]
  } else {
    // Phim lẻ và phim bộ đánh số riêng, nên một mã có thể trỏ tới hai phim khác nhau.
    const kinds: Kind[] = query.kind ? [query.kind] : ['movie', 'tv']
    const found = await Promise.all(
      kinds.map((kind) =>
        get<RawTitle>(`/${kind}/${query.tmdb}`).then(
          (raw) => [toTitle(raw, kind)],
          (error) => {
            if (error instanceof ApiError && error.code === 'not_found') return []
            throw error
          },
        ),
      ),
    )
    items = found.flat()
  }
  return { items, page: 1, totalPages: 1 }
}

export async function detail(id: string): Promise<TitleDetail> {
  const [kind, number] = id.split('-') as [Kind, string]
  const raw = await get<RawDetail>(`/${kind}/${number}`, {
    append_to_response: 'credits,videos,watch/providers,recommendations,translations,images,keywords,external_ids',
    include_image_language: 'vi,en,null',
    include_video_language: 'vi,en,null',
  })
  return toDetail(raw, kind)
}

export async function home(): Promise<HomeData> {
  const shelf = async (id: string, title: string, params: Partial<Filters>) => {
    const filters: Filters = { kind: 'movie', genre: '', country: '', year: '', keyword: '', sort: 'popular', ...params }
    const more = new URLSearchParams({ loai: filters.kind })
    if (filters.genre) more.set('the-loai', filters.genre)
    if (filters.country) more.set('quoc-gia', filters.country)
    if (filters.sort !== 'popular') more.set('sap-xep', filters.sort)
    return { id, title, items: (await discover(filters, 1)).items, more: `/kham-pha?${more}` }
  }
  // Lỗi khoá phải được báo ngay, còn một hàng phim lỗi lẻ thì chỉ ẩn hàng đó.
  const trending = await get<RawPage>('/trending/all/day')
  const items = toPage(trending, 'movie').items
  const shelves = await Promise.allSettled([
    shelf('phim-moi', 'Phim lẻ mới ra mắt', { sort: 'newest' }),
    shelf('phim-bo', 'Phim bộ đang hot', { kind: 'tv' }),
    shelf('han', 'Phim bộ Hàn Quốc', { kind: 'tv', country: 'KR' }),
    shelf('viet', 'Điện ảnh Việt Nam', { country: 'VN' }),
    shelf('hoat-hinh', 'Hoạt hình', { genre: 'hoat-hinh' }),
    shelf('trung', 'Phim bộ Trung Quốc', { kind: 'tv', country: 'CN' }),
    shelf('kinh-di', 'Kinh dị, xem nhớ bật đèn', { genre: 'kinh-di' }),
  ])
  return {
    hero: items.filter((t) => t.backdrop && t.overview).slice(0, 6),
    shelves: [
      { id: 'top', title: 'Top 10 hôm nay', items: items.slice(0, 10), ranked: true },
      ...shelves.flatMap((r) => (r.status === 'fulfilled' && r.value.items.length ? [r.value] : [])),
    ],
  }
}
