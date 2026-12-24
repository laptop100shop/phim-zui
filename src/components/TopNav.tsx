import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { LISTS } from '../lib/lists'
import type { Kind } from '../lib/types'
import { FacetLinks, FACETS, KindSwitch, type Facet } from './CatalogLinks'

type Menu = 'lists' | Facet

const LABELS: [Menu, string][] = [
  ['lists', 'Danh sách'],
  ...(Object.keys(FACETS) as Facet[]).map((facet): [Menu, string] => [facet, FACETS[facet].label]),
]

export function TopNav() {
  const { pathname, search, key } = useLocation()
  const [open, setOpen] = useState<Menu>()
  const [kind, setKind] = useState<Kind>('movie')
  const nav = useRef<HTMLElement>(null)
  const browsing = pathname === '/kham-pha'
  const type = new URLSearchParams(search).get('loai')
  const current = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {})

  useEffect(() => setOpen(undefined), [key])
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => !nav.current?.contains(event.target as Node) && setOpen(undefined)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  return (
    <nav
      ref={nav}
      className="topnav"
      aria-label="Chính"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        nav.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus()
        setOpen(undefined)
      }}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(undefined)}
    >
      <Link to="/danh-sach/tap-moi" viewTransition {...current(pathname === '/danh-sach/tap-moi')}>
        Mới cập nhật
      </Link>
      <Link to="/kham-pha?loai=movie" viewTransition {...current(browsing && type !== 'tv')}>
        Phim lẻ
      </Link>
      <Link to="/kham-pha?loai=tv" viewTransition {...current(browsing && type === 'tv')}>
        Phim bộ
      </Link>
      {LABELS.map(([menu, label]) => (
        <button key={menu} type="button" aria-expanded={open === menu} onClick={() => setOpen(open === menu ? undefined : menu)}>
          {label} <ChevronDown aria-hidden />
        </button>
      ))}
      {open && (
        <div className="mega">
          {open === 'lists' ? (
            <ListLinks />
          ) : (
            <>
              <KindSwitch kind={kind} onChange={setKind} />
              <FacetLinks facet={open} kind={kind} />
            </>
          )}
        </div>
      )}
    </nav>
  )
}

export const ListLinks = () => (
  <div className="links-grid">
    {Object.entries(LISTS).map(([slug, label]) => (
      <Link key={slug} to={`/danh-sach/${slug}`} viewTransition>
        {label}
      </Link>
    ))}
    <Link to="/kham-pha?loai=tv&the-loai=hoat-hinh&quoc-gia=JP" viewTransition>
      Anime Nhật
    </Link>
    <Link to="/kho-mo" viewTransition>
      Kho phim mở, xem trọn vẹn
    </Link>
  </div>
)
