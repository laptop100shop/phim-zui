import { ExternalLink, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Clip, TitleDetail } from '../lib/types'
import { Player } from './Player'

export interface Video {
  id: string
  name: string
  /** File phát bằng trình phát của trang. Không có, hoặc phát lỗi, thì dùng `embed`. */
  src?: string
  poster?: string
  subtitles?: Clip['subtitles']
  embed?: string
  link?: { url: string; label: string }
}

export const trailerVideo = (title: TitleDetail): Video | undefined =>
  title.trailer
    ? {
        id: `trailer-${title.id}`,
        name: `Trailer: ${title.name}`,
        embed: `https://www.youtube-nocookie.com/embed/${title.trailer}?autoplay=1&rel=0&hl=vi&cc_lang_pref=vi`,
        link: { url: `https://www.youtube.com/watch?v=${title.trailer}`, label: 'Mở trên YouTube' },
      }
    : undefined

export const filmVideo = (title: TitleDetail): Video | undefined =>
  title.archiveId
    ? {
        id: title.id,
        name: title.name,
        src: title.archiveFile && `https://archive.org/download/${title.archiveId}/${encodeURIComponent(title.archiveFile)}`,
        embed: `https://archive.org/embed/${title.archiveId}`,
        link: { url: `https://archive.org/details/${title.archiveId}`, label: 'Mở trên Internet Archive' },
      }
    : undefined

export const clipVideo = (title: TitleDetail): Video | undefined =>
  title.clip && {
    id: `clip-${title.id}`,
    name: `${title.name}: ${title.clip.label.toLowerCase()}`,
    src: `${import.meta.env.BASE_URL}clips/${title.clip.file}.mp4`,
    poster: `${import.meta.env.BASE_URL}clips/${title.clip.file}.jpg`,
    subtitles: title.clip.subtitles,
  }

const NO_SUBTITLES: Clip['subtitles'] = []

export function Theater({ video, onClose }: { video: Video; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)
  // Khung xem thử chặn video từ trang khác, chỉ phát được đoạn phim đi kèm.
  const blocked = import.meta.env.MODE === 'demo' && !!video.embed

  useEffect(() => {
    const element = dialog.current!
    if (!element.open) element.showModal()
    // showModal tự chuyển tiêu điểm sang liên kết đầu tiên, nên trả lại cho trình phát.
    element.querySelector<HTMLElement>('.player')?.focus()
    document.documentElement.classList.add('locked')
    return () => {
      document.documentElement.classList.remove('locked')
      element.close()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      className="theater"
      aria-label={video.name}
      onCancel={(e) => {
        // Bỏ chọn file cũng phát ra sự kiện cancel và nổi lên tới đây.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="theater-bar">
        <b>{video.name}</b>
        {video.link && (
          <a href={video.link.url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden /> <span>{video.link.label}</span>
          </a>
        )}
        <button type="button" onClick={onClose} aria-label="Đóng">
          <X />
        </button>
      </div>
      {blocked ? (
        <div className="screen">
          <p>Bản xem trước chặn video từ trang khác. Bấm nút mở liên kết phía trên để xem, còn trên trang thật video phát ngay tại đây.</p>
        </div>
      ) : video.src && !failed ? (
        <Player
          id={video.id}
          src={video.src}
          poster={video.poster}
          subtitles={video.subtitles ?? NO_SUBTITLES}
          onFail={() => setFailed(true)}
        />
      ) : video.embed ? (
        <iframe
          className="screen"
          src={video.embed}
          title={video.name}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className="screen">
          <p>Không phát được video này. Tải lại trang rồi thử lại nhé.</p>
        </div>
      )}
    </dialog>
  )
}
