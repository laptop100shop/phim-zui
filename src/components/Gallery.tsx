import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Picture } from '../lib/types'
import { Scroller } from './Row'

export function Gallery({ name, images }: { name: string; images: Picture[] }) {
  const [index, setIndex] = useState<number>()
  return (
    <section className="row" id="hinh-anh">
      <div className="row-head">
        <h2>Hình ảnh</h2>
      </div>
      <Scroller label="Hình ảnh">
        {images.map((image, i) => (
          <button key={image.thumb} type="button" className="shot" onClick={() => setIndex(i)} aria-label={`Phóng to ảnh ${i + 1}`}>
            <img src={image.thumb} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </Scroller>
      {index !== undefined && (
        <Lightbox name={name} images={images} index={index} onMove={setIndex} onClose={() => setIndex(undefined)} />
      )}
    </section>
  )
}

interface Props {
  name: string
  images: Picture[]
  index: number
  onMove: (index: number) => void
  onClose: () => void
}

function Lightbox({ name, images, index, onMove, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const move = (by: number) => onMove((index + by + images.length) % images.length)

  useEffect(() => {
    const element = dialog.current!
    if (!element.open) element.showModal()
    document.documentElement.classList.add('locked')
    return () => {
      document.documentElement.classList.remove('locked')
      element.close()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={`Hình ảnh phim ${name}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
    >
      <img src={images[index]!.full} alt={`Ảnh ${index + 1} của phim ${name}`} />
      <div className="buttons">
        <button type="button" onClick={() => move(-1)} aria-label="Ảnh trước">
          <ChevronLeft />
        </button>
        <span className="clock">
          {index + 1} / {images.length}
        </span>
        <button type="button" onClick={() => move(1)} aria-label="Ảnh sau">
          <ChevronRight />
        </button>
        <button type="button" onClick={onClose} aria-label="Đóng">
          <X />
        </button>
      </div>
    </dialog>
  )
}
