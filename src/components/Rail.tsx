import { Heart, Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router'

/** Dấu hiệu riêng: chữ Z có tam giác phát phim ở giữa. */
export const Mark = () => (
  <svg className="mark" viewBox="0 0 40 40" aria-hidden>
    <circle cx="20" cy="20" r="20" fill="currentColor" />
    <path d="M12 12h16L14 28h15" fill="none" stroke="var(--mark, #fff)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SLOT = 'cot-phai'

/** Cột dọc bên phải khung kính. Trang chi tiết thay các mục bằng lối tắt tới từng phần. */
export const Rail = () => (
  <aside className="sidebar" aria-label="Lối tắt">
    <div className="rail-inner">
      <NavLink to="/danh-muc" className="rail-menu" viewTransition aria-label="Danh mục">
        <Menu />
      </NavLink>
      <div id={SLOT} className="rail-links" />
      <div className="rail-links">
        <NavLink to="/danh-sach/thinh-hanh" viewTransition>
          Thịnh hành
        </NavLink>
        <NavLink to="/danh-sach/sap-chieu" viewTransition>
          Sắp chiếu
        </NavLink>
        <NavLink to="/kho-mo" viewTransition>
          Kho phim mở
        </NavLink>
      </div>
      <NavLink to="/yeu-thich" className="rail-heart" viewTransition aria-label="Phim yêu thích">
        <Heart />
      </NavLink>
    </div>
  </aside>
)

export function RailLinks({ sections }: { sections: [id: string, label: string][] }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => setSlot(document.getElementById(SLOT)), [])
  if (!slot) return null
  return createPortal(
    sections.map(([id, label]) => (
      <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}>
        {label}
      </button>
    )),
    slot,
  )
}
