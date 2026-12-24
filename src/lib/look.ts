import { useEffect, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { artUrl } from './art'
import type { Title } from './types'

export const LOOKS = {
  glass: { name: 'Khung kính', note: 'Kính mờ, tông cát ấm', bar: '#cfc3b8' },
  poster: { name: 'Áp phích', note: 'Nền tối, chữ rạp phim', bar: '#170a0c' },
  day: { name: 'Ban ngày', note: 'Nền trắng, dễ đọc', bar: '#ffffff' },
}
export type Look = keyof typeof LOOKS

const KEY = 'phim-zui:giao-dien'
const DEFAULT: Look = 'glass'

function load(): Look {
  try {
    const saved = localStorage.getItem(KEY)
    return saved && Object.hasOwn(LOOKS, saved) ? (saved as Look) : DEFAULT
  } catch {
    return DEFAULT
  }
}

let look = load()
const listeners = new Set<() => void>()

/** CSS đọc `data-look` trên thẻ html để đổi toàn bộ màu, chữ và bố cục. */
export function applyLook() {
  document.documentElement.dataset.look = look
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', LOOKS[look].bar)
}

export function setLook(next: Look) {
  if (next === look) return
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Trình duyệt chặn lưu trữ thì lần sau quay về giao diện mặc định.
  }
  const change = () => {
    look = next
    applyLook()
    flushSync(() => listeners.forEach((listener) => listener()))
  }
  if (document.startViewTransition) document.startViewTransition(change)
  else change()
}

export const useLook = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => look,
  )

/**
 * Vẽ sẵn ảnh đã làm mờ cho mặt kính. Dùng `filter` hay `backdrop-filter` ở lớp phủ kín màn hình
 * khiến trình duyệt tính lại độ mờ ở mỗi khung hình khi cuộn.
 */
function paintFrost(image: HTMLImageElement) {
  const canvas = document.querySelector<HTMLCanvasElement>('.frost canvas')
  const small = document.createElement('canvas')
  small.width = 20
  small.height = 12
  small.getContext('2d')?.drawImage(image, 0, 0, small.width, small.height)
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return
  // Trình duyệt chưa có `filter` cho canvas thì bước thu nhỏ rồi phóng to ở trên đã đủ mờ.
  context.filter = 'blur(3px) saturate(1.35)'
  context.drawImage(small, -8, -5, canvas.width + 16, canvas.height + 10)
}

/** Đặt ảnh của phim đang xem làm nền phía sau khung kính. */
export function useAmbient(title?: Pick<Title, 'backdrop'>) {
  const backdrop = title?.backdrop
  useEffect(() => {
    if (!backdrop) return
    const url = backdrop.startsWith('art:') ? artUrl(backdrop.slice(4), true) : backdrop.replace('/w1280/', '/w780/')
    document.documentElement.style.setProperty('--ambient', `url("${url}")`)
    const image = new Image()
    image.onload = () => paintFrost(image)
    image.src = url
    return () => {
      image.onload = null
    }
  }, [backdrop])
}
