/**
 * Server-side proxy for KKPhim's public catalog API.
 * Only explicitly supported read-only routes are forwarded.
 */
const UPSTREAM = 'https://phimapi.com'

const PATHS = [
  /^\/v1\/api\/home$/,
  /^\/v1\/api\/danh-sach$/,
  /^\/tmdb\/movie\/\d+$/,
  /^\/tmdb\/tv\/\d+$/,
  /^\/imdb\/title\/tt\d{7,9}$/,
  /^\/phim\/[a-z0-9-]+$/i,
  /^\/phim\/id\/[a-zA-Z0-9-]+$/,
]

const ALLOWED_PARAMS = new Set([
  'page', 'limit', 'sort_field', 'sort_type', 'category', 'country',
  'year', 'month', 'week', 'year',
])

const json = (status: number, body: unknown, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cache,
    },
  })

export async function GET(request: Request): Promise<Response> {
  const incoming = new URL(request.url).searchParams
  const path = incoming.get('path') ?? ''
  if (!PATHS.some((pattern) => pattern.test(path))) {
    return json(400, { error: 'bad_path' })
  }

  const url = new URL(UPSTREAM + path)
  for (const [name, value] of incoming) {
    if (ALLOWED_PARAMS.has(name)) url.searchParams.set(name, value)
  }

  try {
    const upstream = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    })
    if (upstream.status === 404) return json(404, { error: 'not_found' })
    if (!upstream.ok) return json(502, { error: 'upstream', status: upstream.status })
    const body = await upstream.json()
    return json(
      200,
      body,
      `public, max-age=60, s-maxage=300, stale-while-revalidate=1800`,
    )
  } catch {
    return json(504, { error: 'unreachable' })
  }
}
