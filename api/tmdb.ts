/**
 * Cầu nối tới TMDB: giữ API key ở máy chủ và để CDN của Vercel lưu đệm kết quả.
 * Chỉ cho qua những đường dẫn và tham số mà giao diện dùng.
 */
const UPSTREAM = 'https://api.themoviedb.org/3'

const PATHS = [
  /^\/trending\/(all|movie|tv)\/(day|week)$/,
  /^\/discover\/(movie|tv)$/,
  /^\/search\/multi$/,
  /^\/(movie|tv)\/\d+$/,
  /^\/movie\/(now_playing|upcoming|top_rated)$/,
  /^\/tv\/(airing_today|on_the_air|top_rated)$/,
  /^\/find\/tt\d+$/,
]

const PARAMS = new Set([
  'append_to_response',
  'external_source',
  'first_air_date.gte',
  'first_air_date.lte',
  'include_image_language',
  'include_video_language',
  'page',
  'primary_release_date.gte',
  'primary_release_date.lte',
  'query',
  'sort_by',
  'vote_count.gte',
  'region',
  'with_genres',
  'with_keywords',
  'with_origin_country',
])

const json = (status: number, body: unknown, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache },
  })

export async function GET(request: Request): Promise<Response> {
  const incoming = new URL(request.url).searchParams
  const path = incoming.get('path') ?? ''
  if (!PATHS.some((pattern) => pattern.test(path))) return json(400, { error: 'bad_path' })

  const key = process.env.TMDB_API_KEY?.trim()
  if (!key) return json(503, { error: 'no_key' })

  const url = new URL(UPSTREAM + path)
  for (const [name, value] of incoming) if (PARAMS.has(name)) url.searchParams.set(name, value)
  url.searchParams.set('language', 'vi-VN')
  url.searchParams.set('include_adult', 'false')

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`
  else url.searchParams.set('api_key', key)

  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(8000) })
    if (response.status === 401) return json(502, { error: 'invalid_key' })
    if (response.status === 404) return json(404, { error: 'not_found' })
    if (!response.ok) return json(502, { error: 'upstream' })
    const seconds = path.startsWith('/search') ? 600 : 3600
    return json(
      200,
      await response.json(),
      `public, max-age=300, s-maxage=${seconds}, stale-while-revalidate=86400`,
    )
  } catch {
    return json(504, { error: 'unreachable' })
  }
}
