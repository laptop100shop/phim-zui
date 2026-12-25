/**
 * KKPhim provider client. Metadata remains owned by TMDB;
 * this module only resolves a matching title and its playback episodes.
 */

export interface KKPhimEpisode {
  name: string
  slug: string
  filename?: string
  link_embed?: string
  link_m3u8?: string
}

export interface KKPhimServer {
  name: string
  episodes: KKPhimEpisode[]
}

export interface KKPhimMovie {
  id: string
  name: string
  slug: string
  origin_name?: string
  type?: string
  status?: string
  poster_url?: string
  thumb_url?: string
  year?: number
  tmdb?: { type?: string; id?: string; season?: number; vote_average?: number; vote_count?: number }
  imdb?: { id?: string }
  episodes: KKPhimServer[]
}

export class KKPhimError extends Error {
  constructor(public code: string) {
    super(code)
    this.name = 'KKPhimError'
  }
}

type UnknownRecord = Record<string, unknown>
const record = (value: unknown): UnknownRecord =>
  value && typeof value === 'object' ? value as UnknownRecord : {}
const text = (value: unknown): string => typeof value === 'string' ? value : ''

async function request<T>(path: string): Promise<T> {
  const query = new URLSearchParams({ path })
  const response = await fetch(`/api/kkphim?${query}`)
  const isJson = response.headers.get('content-type')?.includes('application/json')
  if (!isJson) throw new KKPhimError('invalid_response')
  const body = await response.json()
  if (!response.ok) throw new KKPhimError(record(body).error as string || 'upstream')
  return body as T
}

function normalizeEpisode(value: unknown): KKPhimEpisode | undefined {
  const item = record(value)
  const name = text(item.name)
  const slug = text(item.slug)
  const embed = text(item.link_embed)
  const m3u8 = text(item.link_m3u8)
  if (!name && !slug && !embed && !m3u8) return
  return { name: name || slug || 'Tập phim', slug, filename: text(item.filename) || undefined,
    link_embed: embed || undefined, link_m3u8: m3u8 || undefined }
}

function normalizeServers(value: unknown): KKPhimServer[] {
  if (!Array.isArray(value)) return []
  return value.map((entry) => {
    const server = record(entry)
    const data = Array.isArray(server.server_data) ? server.server_data : []
    return {
      name: text(server.server_name) || 'Server',
      episodes: data.map(normalizeEpisode).filter((episode): episode is KKPhimEpisode => !!episode),
    }
  }).filter((server) => server.episodes.length > 0)
}

function unwrapMovie(value: unknown): UnknownRecord | undefined {
  const root = record(value)
  // KKPhim responses can wrap the movie in `movie` or `data`.
  const candidate = record(root.movie ?? root.data ?? root)
  if (!text(candidate.slug) && !text(candidate.name)) return
  return candidate
}

function toMovie(value: unknown): KKPhimMovie | undefined {
  const raw = unwrapMovie(value)
  if (!raw) return
  const episodes = normalizeServers(raw.episodes)
  return {
    id: text(raw._id) || text(raw.id),
    name: text(raw.name),
    slug: text(raw.slug),
    origin_name: text(raw.origin_name) || undefined,
    type: text(raw.type) || undefined,
    status: text(raw.status) || undefined,
    poster_url: text(raw.poster_url) || undefined,
    thumb_url: text(raw.thumb_url) || undefined,
    year: typeof raw.year === 'number' ? raw.year : undefined,
    tmdb: record(raw.tmdb) as KKPhimMovie['tmdb'],
    imdb: record(raw.imdb) as KKPhimMovie['imdb'],
    episodes,
  }
}

/** Resolve a TMDB movie/show ID to a KKPhim title, if available. */
export async function findKKPhimByTmdb(tmdbId: number, kind: 'movie' | 'tv' = 'movie') {
  if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) throw new KKPhimError('invalid_tmdb_id')
  const raw = await request<unknown>(`/tmdb/${kind}/${tmdbId}`)
  const movie = toMovie(raw)
  return movie
}

/** Fetch the full KKPhim detail by slug, including server/episode links. */
export async function getKKPhimDetail(slug: string) {
  if (!/^[a-z0-9-]+$/i.test(slug)) throw new KKPhimError('invalid_slug')
  const raw = await request<unknown>(`/phim/${encodeURIComponent(slug)}`)
  return toMovie(raw)
}

/** Resolve by TMDB ID and re-fetch details if the lookup response lacks episodes. */
export async function resolveKKPhim(tmdbId: number, kind: 'movie' | 'tv' = 'movie') {
  const match = await findKKPhimByTmdb(tmdbId, kind)
  if (!match?.slug) return undefined
  if (match.episodes.length) return match
  return getKKPhimDetail(match.slug)
}
