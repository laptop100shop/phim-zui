import { useSyncExternalStore } from 'react'
import type { Title } from './types'

const KEY = 'phim-zui:yeu-thich'

function load(): Title[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

let items = load()
const listeners = new Set<() => void>()

function set(next: Title[], save = true) {
  items = next
  if (save) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      // Trình duyệt chặn lưu trữ: vẫn giữ danh sách cho tới khi đóng trang.
    }
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  if (!listeners.size) addEventListener('storage', sync)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) removeEventListener('storage', sync)
  }
}

function sync(event: StorageEvent) {
  if (event.key === KEY) set(load(), false)
}

export const useFavorites = () => useSyncExternalStore(subscribe, () => items)

export function toggleFavorite(title: Title) {
  if (items.some((item) => item.id === title.id)) return set(items.filter((item) => item.id !== title.id))
  const { id, kind, name, originalName, year, overview, poster, backdrop, rating, genres } = title
  set([{ id, kind, name, originalName, year, overview, poster, backdrop, rating, genres }, ...items])
}
