import { Film } from 'lucide-react'
import { artGround, artUrl } from '../lib/art'
import type { Title } from '../lib/types'

/** Chữ sáng hay tối tùy độ sáng của nền áp phích. */
function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const light = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000
  return light > 140 ? '#1d1214' : '#fff1df'
}

interface Props {
  title: Pick<Title, 'name' | 'poster' | 'year'>
  /** Chỉ hiện ảnh, dùng cho ảnh nhỏ. */
  bare?: boolean
  eager?: boolean
}

export function Poster({ title, bare, eager }: Props) {
  const { poster, name, year } = title
  if (poster?.startsWith('art:')) {
    const art = poster.slice(4)
    return (
      <span className="poster" style={{ color: inkOn(artGround(art)) }}>
        <img src={artUrl(art, false)} alt="" />
        {!bare && (
          <span className={name.length > 22 ? 'lettering long' : 'lettering'} aria-hidden>
            {name}
            <small>{year}</small>
          </span>
        )}
      </span>
    )
  }
  return (
    <span className="poster">
      {poster ? (
        <img
          src={poster}
          alt=""
          width={342}
          height={513}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
        />
      ) : (
        <Film aria-hidden />
      )}
    </span>
  )
}

export function Backdrop({ title, eager }: { title: Pick<Title, 'backdrop' | 'poster'>; eager?: boolean }) {
  const { backdrop } = title
  if (!backdrop) return null
  const src = backdrop.startsWith('art:') ? artUrl(backdrop.slice(4), true) : backdrop
  return <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
}
