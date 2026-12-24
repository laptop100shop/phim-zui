import { Check, Palette } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { LOOKS, setLook, useLook, type Look } from '../lib/look'

export function LookSwitcher() {
  const look = useLook()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => !box.current?.contains(event.target as Node) && setOpen(false)
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])

  return (
    <div
      ref={box}
      className="looks"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        box.current?.querySelector('button')?.focus()
      }}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button type="button" className="looks-toggle" aria-expanded={open} aria-label="Đổi giao diện" onClick={() => setOpen(!open)}>
        <Palette />
      </button>
      {open && (
        <div className="looks-panel" role="group" aria-label="Giao diện">
          {(Object.keys(LOOKS) as Look[]).map((key) => (
            <button key={key} type="button" aria-pressed={look === key} onClick={() => setLook(key)}>
              <i data-swatch={key} aria-hidden />
              <span>
                <b>{LOOKS[key].name}</b>
                <small>{LOOKS[key].note}</small>
              </span>
              {look === key && <Check aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
