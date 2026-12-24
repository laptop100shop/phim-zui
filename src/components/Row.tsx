import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Shelf } from '../lib/types'
import { Card } from './Card'

export function Scroller({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })

  useEffect(() => {
    const element = track.current!
    const update = () => {
      const start = element.scrollLeft < 8
      const end = element.scrollLeft + element.clientWidth > element.scrollWidth - 8
      setEdge((old) => (old.start === start && old.end === end ? old : { start, end }))
    }
    update()
    element.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => {
      element.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [children])

  const move = (direction: number) => {
    const element = track.current!
    element.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <div className="scroller">
      <div className="track" ref={track} role="group" aria-label={label}>
        {children}
      </div>
      <button type="button" className="arrow prev" hidden={edge.start} onClick={() => move(-1)} aria-label="Lùi lại">
        <ChevronLeft />
      </button>
      <button type="button" className="arrow next" hidden={edge.end} onClick={() => move(1)} aria-label="Xem tiếp">
        <ChevronRight />
      </button>
    </div>
  )
}

export function Row({ shelf }: { shelf: Shelf }) {
  return (
    <section className="row" id={shelf.id}>
      <div className="row-head">
        <h2>{shelf.title}</h2>
        {shelf.more && (
          <Link to={shelf.more} viewTransition aria-label={`Xem tất cả: ${shelf.title}`}>
            Xem tất cả <ChevronRight aria-hidden />
          </Link>
        )}
      </div>
      <Scroller label={shelf.title}>
        {shelf.items.map((title, i) => (
          <Card key={title.id} title={title} rank={shelf.ranked ? i + 1 : undefined} />
        ))}
      </Scroller>
    </section>
  )
}
