import { useEffect, useState } from 'react'

export const SLIDE_SECONDS = 8

/** Tự chuyển phim ở banner, dừng khi người dùng đang thao tác bên trong. */
export function useSlides(count: number) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [held, setHeld] = useState(false)
  const running = playing && !held && count > 1

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count)
    }, SLIDE_SECONDS * 1000)
    return () => clearInterval(timer)
  }, [running, count, index])

  return {
    index: index % count,
    setIndex,
    playing,
    running,
    toggle: () => setPlaying((on) => !on),
    hold: { onFocus: () => setHeld(true), onBlur: () => setHeld(false) },
  }
}
