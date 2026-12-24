import { useCallback, useEffect, useState } from 'react'

type Entry = { promise: Promise<unknown>; data?: unknown; at: number }
const cache = new Map<string, Entry>()
const FRESH_MS = 10 * 60_000

export function prefetch<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.promise as Promise<T>
  const promise = load()
  const entry: Entry = { promise, at: Date.now() }
  cache.set(key, entry)
  promise.then(
    (data) => (entry.data = data),
    () => cache.delete(key),
  )
  return promise
}

interface State<T> {
  key: string
  data?: T
  error?: Error
}

/** Đọc dữ liệu có lưu đệm: quay lại trang cũ hiện ngay, không nháy khung chờ. */
export function useQuery<T>(key: string, load: () => Promise<T>) {
  const read = (): State<T> => ({ key, data: cache.get(key)?.data as T | undefined })
  const [state, setState] = useState<State<T>>(read)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    prefetch(key, load).then(
      (data) => active && setState({ key, data }),
      (error: Error) => active && setState({ key, error }),
    )
    return () => {
      active = false
    }
    // `load` luôn đi cùng `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const retry = useCallback(() => {
    setState({ key })
    setAttempt((n) => n + 1)
  }, [key])

  const current = state.key === key ? state : read()
  return { data: current.data, error: current.error, retry }
}
