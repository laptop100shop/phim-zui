import { useSyncExternalStore } from 'react'
import * as library from './library'
import type { ListSlug } from './lists'
import { parseLookup } from './lookup'
import * as tmdb from './tmdb'
import type { Filters } from './types'

/**
 * Chỗ duy nhất giao diện lấy dữ liệu. Có khoá TMDB thì dùng TMDB,
 * chưa có thì dùng kho phim mở làm dữ liệu mẫu.
 */
let sample = import.meta.env.MODE === 'demo'
const listeners = new Set<() => void>()

export const useSampleMode = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => sample,
  )

async function either<T>(live: () => Promise<T>, offline: () => T): Promise<T> {
  if (!sample) {
    try {
      return await live()
    } catch (error) {
      if (!(error instanceof tmdb.ApiError && error.code === 'no_key')) throw error
      sample = true
      listeners.forEach((listener) => listener())
    }
  }
  return offline()
}

export const getHome = () =>
  either(async () => {
    const data = await tmdb.home()
    data.shelves.splice(2, 0, library.openShelf())
    return data
  }, library.home)

export const getDiscover = (filters: Filters, page: number) =>
  either(
    () => tmdb.discover(filters, page),
    () => library.discover(filters),
  )

export const getList = (slug: ListSlug, page: number) =>
  either(
    () => tmdb.list(slug, page),
    () => library.list(slug),
  )

export const getSearch = (query: string, page: number) =>
  either(
    async () => {
      const code = parseLookup(query)
      if (code) return tmdb.lookup(code)
      const result = await tmdb.search(query, page)
      if (page === 1) result.items.unshift(...library.search(query).items.filter((t) => t.id in library.playable))
      return result
    },
    () => library.search(query),
  )

export const getDetail = async (id: string) => {
  if (id.startsWith('mo-')) return library.detail(id)
  if (!/^(movie|tv)-\d+$/.test(id)) throw new tmdb.ApiError('not_found')
  return either(
    () => tmdb.detail(id),
    () => {
      throw new tmdb.ApiError('not_found')
    },
  )
}
