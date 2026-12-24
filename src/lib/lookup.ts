import type { Kind } from './types'

export type Lookup = { imdb: string } | { tmdb: number; kind?: Kind }

/**
 * Nhận ra mã phim trong ô tìm kiếm: `tt0017136`, `tmdb 19`, hoặc đường dẫn dán từ IMDb, TMDB.
 * Số đứng một mình vẫn là tên phim, vì có phim tên "1917" hay "300".
 */
export function parseLookup(text: string): Lookup | undefined {
  const query = text.trim()
  const imdb = /^(?:https?:\/\/(?:www\.|m\.)?imdb\.com\/(?:[a-z-]+\/)?title\/)?(tt\d{7,9})(?:[/?#].*)?$/i.exec(query)
  if (imdb) return { imdb: imdb[1]!.toLowerCase() }
  const link = /themoviedb\.org\/(movie|tv)\/(\d{1,9})/i.exec(query)
  if (link) return { kind: link[1]!.toLowerCase() as Kind, tmdb: Number(link[2]) }
  const id = /^tmdb[\s:#]*(\d{1,9})$/i.exec(query)
  return id ? { tmdb: Number(id[1]) } : undefined
}
