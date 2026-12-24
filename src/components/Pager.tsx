import { useEffect, useRef, useState } from 'react'
import type { Page, Title } from '../lib/types'
import { prefetch } from '../lib/useQuery'
import { Grid, GridSkeleton } from './Card'
import { Failure } from './Message'

/** Lưới phim tự tải thêm khi cuộn gần cuối. Đặt `key` theo bộ lọc để bắt đầu lại. */
export function Pager({
  cacheKey,
  load,
  empty,
}: {
  cacheKey: string
  load: (page: number) => Promise<Page>
  empty: React.ReactNode
}) {
  const [pages, setPages] = useState<Page[]>([])
  const [wanted, setWanted] = useState(1)
  const [error, setError] = useState<Error>()
  const sentinel = useRef<HTMLDivElement>(null)
  const last = pages.at(-1)
  const loading = pages.length < wanted && !error

  useEffect(() => {
    if (!loading) return
    let active = true
    prefetch(`${cacheKey}:${wanted}`, () => load(wanted)).then(
      (page) => active && setPages((old) => [...old.slice(0, wanted - 1), page]),
      (reason: Error) => active && setError(reason),
    )
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, loading, cacheKey])

  const more = !loading && !error && last && last.page < last.totalPages
  useEffect(() => {
    if (!more) return
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && setWanted(pages.length + 1),
      { rootMargin: '600px' },
    )
    observer.observe(sentinel.current!)
    return () => observer.disconnect()
  }, [more, pages.length])

  if (error && !pages.length) return <Failure error={error} retry={() => setError(undefined)} />
  if (!pages.length) return <GridSkeleton count={18} />

  // Danh sách TMDB xê dịch giữa hai lần tải, nên một phim có thể lặp ở trang sau.
  const items = [...new Map(pages.flatMap((p) => p.items).map((t): [string, Title] => [t.id, t])).values()]
  if (!items.length && !more) return <>{empty}</>
  return (
    <>
      <Grid items={items} />
      {loading && <GridSkeleton count={6} />}
      {error && (
        <p className="load-more">
          Chưa tải được trang tiếp.{' '}
          <button type="button" className="button quiet" onClick={() => setError(undefined)}>
            Thử lại
          </button>
        </p>
      )}
      <div ref={sentinel} />
    </>
  )
}
