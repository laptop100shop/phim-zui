import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../../api/tmdb'
import { artNames } from './art'
import { parseLookup } from './lookup'
import * as library from './library'
import { yearOptions, yearRange } from './taxonomy'
import { discoverParams, toDetail } from './tmdb'
import { cueAt, decodeSubtitle, parseSubtitle } from './subtitles'
import type { Filters } from './types'

const filters: Filters = { kind: 'movie', genre: '', country: '', year: '', keyword: '', sort: 'popular' }

describe('mã phim trong ô tìm kiếm', () => {
  it.each([
    ['tt0017136', { imdb: 'tt0017136' }],
    ['https://www.imdb.com/vi/title/tt0017136/?ref_=x', { imdb: 'tt0017136' }],
    ['https://www.themoviedb.org/tv/1399-game-of-thrones', { kind: 'tv', tmdb: 1399 }],
    ['TMDB: 19', { tmdb: 19 }],
    ['1917', undefined],
    ['tt nho', undefined],
  ])('%s', (text, expected) => expect(parseLookup(text)).toEqual(expected))
})

describe('kho phim mở', () => {
  it('lọc theo từ khóa và tìm theo mã IMDb', () => {
    expect(library.discover({ ...filters, keyword: 'nguoi-may' }).items.map((t) => t.id)).toEqual(['mo-metropolis', 'mo-tears-of-steel'])
    expect(library.search('tt0017136').items.map((t) => t.id)).toEqual(['mo-metropolis'])
  })
  it('tìm không cần dấu', () => {
    expect(library.search('co xe ma').items.map((t) => t.name)).toEqual(['Cỗ xe ma'])
    expect(library.search('dau may').items[0]?.id).toBe('mo-the-general')
    expect(library.search('buster keaton').items).toHaveLength(2)
  })
  it('lọc kết hợp', () => {
    const found = library.discover({ ...filters, genre: 'kinh-di', country: 'DE', year: '1920s' }).items
    expect(found.map((t) => t.id)).toEqual(['mo-nosferatu', 'mo-caligari'])
    expect(library.discover({ ...filters, kind: 'tv' }).items).toHaveLength(2)
  })
  it('phim nào cũng có tranh', () => {
    const { shelves } = library.home()
    const posters = shelves.flatMap((s) => s.items).map((t) => t.poster!.slice(4))
    expect(posters.filter((name) => !artNames.includes(name))).toEqual([])
  })
})

describe('tham số TMDB', () => {
  it('đổi bộ lọc sang tham số discover', () => {
    expect(discoverParams({ kind: 'tv', genre: 'vien-tuong', country: 'KR', year: '2010s', keyword: '12', sort: 'rating' }, 2)).toMatchObject({
      page: 2,
      with_genres: 10765,
      with_keywords: '12',
      with_origin_country: 'KR',
      sort_by: 'vote_average.desc',
      'first_air_date.gte': '2010-01-01',
      'first_air_date.lte': '2019-12-31',
    })
  })
  it('"mới nhất" không lấy phim chưa chiếu', () => {
    const today = new Date(2026, 11, 24)
    expect(discoverParams({ ...filters, sort: 'newest', year: '2026' }, 1, today)['primary_release_date.lte']).toBe('2026-12-24')
    expect(discoverParams({ ...filters, sort: 'newest', year: '2020' }, 1, today)['primary_release_date.lte']).toBe('2020-12-31')
  })
  it('năm và thập niên không chồng nhau', () => {
    expect(yearOptions(2026).slice(8, 12)).toEqual(['2018', '2017', '2010s', '2000s'])
    expect(yearRange('abc')).toBeUndefined()
  })
  it('chọn trailer chính thức, mô tả tiếng Anh khi thiếu tiếng Việt', () => {
    const video = (key: string, type: string, official: boolean) => ({ key, type, official, site: 'YouTube', iso_639_1: 'en' })
    const result = toDetail(
      {
        id: 1,
        title: 'A',
        overview: '',
        videos: { results: [video('clip', 'Clip', true), video('teaser', 'Teaser', true), video('trailer', 'Trailer', true)] },
        translations: { translations: [{ iso_639_1: 'en', data: { overview: 'English' } }] },
        'watch/providers': { results: { VN: { link: 'x', flatrate: [{ provider_name: 'N' }], buy: [{ provider_name: 'N' }] } } },
      },
      'movie',
    )
    expect(result).toMatchObject({ trailer: 'trailer', overview: 'English', providers: [{ name: 'N', type: 'Gói thuê bao' }] })
  })
})

describe('/api/tmdb', () => {
  const call = (query: string) => GET(new Request(`http://x/api/tmdb?${query}`))
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })
  it('chặn đường dẫn lạ và báo thiếu khóa', async () => {
    vi.stubEnv('TMDB_API_KEY', '')
    expect((await call('path=/account')).status).toBe(400)
    expect(await (await call('path=/movie/1')).json()).toEqual({ error: 'no_key' })
  })
  it('gửi đúng loại khóa, bỏ tham số lạ', async () => {
    const upstream = vi.fn(async (_url: URL, _init: RequestInit) => Response.json({ ok: 1 }))
    vi.stubGlobal('fetch', upstream)
    vi.stubEnv('TMDB_API_KEY', 'abc')
    const response = await call('path=/discover/tv&with_genres=16&api_key=x&language=en')
    const url = upstream.mock.calls[0]![0]
    expect(Object.fromEntries(url.searchParams)).toEqual({ with_genres: '16', language: 'vi-VN', include_adult: 'false', api_key: 'abc' })
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600')

    vi.stubEnv('TMDB_API_KEY', 'eyJtoken')
    await call('path=/movie/1')
    const [secondUrl, init] = upstream.mock.calls[1]!
    expect(secondUrl.searchParams.has('api_key')).toBe(false)
    expect(init.headers).toMatchObject({ Authorization: 'Bearer eyJtoken' })
  })
  it('không lưu đệm khi khóa sai', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 401 }))
    vi.stubEnv('TMDB_API_KEY', 'abc')
    const response = await call('path=/movie/1')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(await response.json()).toEqual({ error: 'invalid_key' })
  })
})

describe('phụ đề', () => {
  it('đọc SRT kiểu Windows, bỏ thẻ và lệnh vị trí', () => {
    const cues = parseSubtitle('1\r\n00:00:01,500 --> 00:00:03,000\r\n<i>Xin chào</i>\r\n{\\an8}bạn &amp; tôi\r\n\r\n2\r\n00:01:00,000 --> 00:01:02,000\r\nHết')
    expect(cues).toEqual([
      { start: 1.5, end: 3, text: 'Xin chào\nbạn & tôi' },
      { start: 60, end: 62, text: 'Hết' },
    ])
  })
  it('đọc VTT thiếu giờ, có tham số và ghi chú', () => {
    const cues = parseSubtitle('WEBVTT\n\nNOTE ghi chú\n\na\n00:02.000 --> 00:04.000 line:10%\n<v An>Chào\n')
    expect(cues).toEqual([{ start: 2, end: 4, text: 'Chào' }])
  })
  it('hiện cùng lúc các câu chồng nhau', () => {
    const cues = [{ start: 0, end: 5, text: 'a' }, { start: 2, end: 3, text: 'b' }]
    expect(cueAt(cues, 2.5)).toBe('a\nb')
    expect(cueAt(cues, 5)).toBe('')
  })
  it('nhận đúng bảng mã UTF-8, UTF-16 và Windows-1258', () => {
    const text = 'Tiếng Việt'
    expect(decodeSubtitle(new TextEncoder().encode('\uFEFF' + text))).toBe(text)
    const wide = new Uint8Array([0xff, 0xfe, ...[...text].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8])])
    expect(decodeSubtitle(wide)).toBe(text)
    // "Vi" + "ê" + dấu nặng rời + "t" theo Windows-1258
    expect(decodeSubtitle(new Uint8Array([0x56, 0x69, 0xea, 0xf2, 0x74]))).toBe('Việt')
  })
})
