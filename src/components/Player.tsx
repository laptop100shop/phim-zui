import {
  Captions, Check, FileUp, Maximize, Minimize, Pause, PictureInPicture2, Play, RotateCcw, RotateCw, Settings, Volume2,
  VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { cueAt, decodeSubtitle, parseSubtitle, type Cue } from '../lib/subtitles'
import type { Subtitle } from '../lib/types'

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2]
const SIZES = { small: 'Nhỏ', medium: 'Vừa', large: 'Lớn' }
const PREFS = 'phim-zui:trinh-phat'
const PLACES = 'phim-zui:xem-do'

interface Prefs {
  volume: number
  muted: boolean
  speed: number
  size: keyof typeof SIZES
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? '{}') }
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Trình duyệt chặn lưu trữ thì chỉ mất phần ghi nhớ.
  }
}

const clock = (value: number) => {
  const total = Math.max(0, Math.floor(value || 0))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

interface Props {
  /** Khóa để nhớ đoạn đang xem dở. */
  id: string
  src: string
  poster?: string
  subtitles: Subtitle[]
  onFail: () => void
}

export function Player({ id, src, poster, subtitles, onFail }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const lastTap = useRef({ at: 0, side: 0 })

  const [prefs, setPrefs] = useState(() => read<Prefs>(PREFS, { volume: 1, muted: false, speed: 1, size: 'medium' }))
  const [paused, setPaused] = useState(true)
  const [waiting, setWaiting] = useState(true)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [hover, setHover] = useState<number>()
  const [awake, setAwake] = useState(true)
  const [full, setFull] = useState(false)
  const [menu, setMenu] = useState<'subtitles' | 'settings'>()
  const [notice, setNotice] = useState<{ text: string; key: number }>()
  const [dropping, setDropping] = useState(false)

  const [added, setAdded] = useState<{ label: string; cues: Cue[] }[]>([])
  const tracks = useMemo(
    () => [...subtitles.map((s) => ({ label: s.label, cues: parseSubtitle(s.text) })), ...added],
    [subtitles, added],
  )
  const [track, setTrack] = useState(subtitles.length ? 0 : -1)
  const lastTrack = useRef(0)
  const [delay, setDelay] = useState(0)
  const line = track >= 0 && tracks[track] ? cueAt(tracks[track].cues, time - delay) : ''

  const say = useCallback((text: string) => setNotice((old) => ({ text, key: (old?.key ?? 0) + 1 })), [])
  const wake = useCallback(() => {
    setAwake(true)
    clearTimeout(idle.current)
    idle.current = setTimeout(() => setAwake(false), 2600)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(undefined), 900)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const element = video.current!
    element.volume = prefs.volume
    element.muted = prefs.muted
    element.playbackRate = prefs.speed
    write(PREFS, prefs)
  }, [prefs])

  // Đồng hồ chạy theo khung hình để phụ đề hiện đúng lúc; sự kiện timeupdate chỉ báo 4 lần mỗi giây.
  useEffect(() => {
    if (paused) return
    let frame = 0
    const tick = () => {
      const now = video.current?.currentTime ?? 0
      setTime((old) => (Math.abs(now - old) >= 0.08 ? now : old))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [paused])

  const save = useCallback(() => {
    const element = video.current
    if (!element?.duration) return
    const places = read<Record<string, number>>(PLACES, {})
    const { currentTime: at, duration: total } = element
    // Mới xem vài giây hoặc sắp hết thì lần sau phát từ đầu.
    if (at > 5 && at < total - Math.min(60, total * 0.05)) places[id] = Math.floor(at)
    else delete places[id]
    write(PLACES, places)
  }, [id])

  useEffect(() => {
    const element = video.current!
    const timer = setInterval(() => !element.paused && save(), 5000)
    addEventListener('pagehide', save)
    const onFull = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', onFull)
    return () => {
      save()
      clearInterval(timer)
      clearTimeout(idle.current)
      removeEventListener('pagehide', save)
      document.removeEventListener('fullscreenchange', onFull)
    }
  }, [save])

  // Giữ phím tắt hoạt động khi vừa mở trình phát và sau khi đóng bảng chọn.
  useEffect(() => {
    if (!menu) box.current?.focus()
  }, [menu])

  const toggle = () => {
    const element = video.current!
    if (element.paused) element.play().catch(() => {})
    else element.pause()
    wake()
  }
  const seek = (to: number) => {
    const element = video.current!
    if (!element.duration) return
    element.currentTime = Math.min(Math.max(to, 0), element.duration)
    setTime(element.currentTime)
    wake()
  }
  const skip = (by: number) => {
    seek(video.current!.currentTime + by)
    say(by > 0 ? `+${by} giây` : `−${-by} giây`)
  }
  const setVolume = (volume: number) => {
    const next = Math.round(Math.min(Math.max(volume, 0), 1) * 100) / 100
    setPrefs((p) => ({ ...p, volume: next, muted: next === 0 }))
    say(`Âm lượng ${Math.round(next * 100)}%`)
  }
  const setSpeed = (speed: number) => {
    setPrefs((p) => ({ ...p, speed }))
    say(`Tốc độ ${speed.toLocaleString('vi')}×`)
  }
  const mute = () => setPrefs((p) => ({ ...p, muted: !p.muted, volume: p.volume || 0.5 }))
  const chooseTrack = (index: number) => {
    if (index >= 0) lastTrack.current = index
    setTrack(index)
    say(index < 0 ? 'Tắt phụ đề' : `Phụ đề: ${tracks[index]!.label}`)
  }
  const fullscreen = () => {
    const element = video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }
    if (document.fullscreenElement) void document.exitFullscreen()
    else if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => say('Trình duyệt chặn toàn màn hình'))
    else element.webkitEnterFullscreen?.()
  }
  const pip = () => {
    if (document.pictureInPictureElement) void document.exitPictureInPicture()
    else video.current!.requestPictureInPicture().catch(() => say('Không mở được cửa sổ nhỏ'))
  }

  const addSubtitle = async (chosen?: File) => {
    if (!chosen) return
    if (!/\.(srt|vtt)$/i.test(chosen.name)) return say('Chỉ đọc được file .srt và .vtt')
    if (chosen.size > 5_000_000) return say('File phụ đề quá lớn')
    const cues = parseSubtitle(decodeSubtitle(new Uint8Array(await chosen.arrayBuffer())))
    if (!cues.length) return say('File này không có câu phụ đề nào')
    setAdded((old) => [...old, { label: chosen.name, cues }])
    lastTrack.current = tracks.length
    setTrack(tracks.length)
    setDelay(0)
    setMenu(undefined)
    say(`Đã thêm ${cues.length} câu phụ đề`)
  }

  const onKey = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target as HTMLElement
    const key = event.key.toLowerCase()
    if (key === 'escape' && menu) {
      event.preventDefault()
      event.stopPropagation()
      return setMenu(undefined)
    }
    wake()
    // Phím cách trên nút và phím mũi tên trên thanh trượt giữ nghĩa vốn có.
    if (target.closest('button') && (key === ' ' || key === 'enter')) return
    if (target.matches('input[type=range]') && key.startsWith('arrow')) return
    const now = video.current!
    const actions: Record<string, () => void> = {
      ' ': toggle,
      k: toggle,
      arrowleft: () => skip(-5),
      arrowright: () => skip(5),
      j: () => skip(-10),
      l: () => skip(10),
      arrowup: () => setVolume(now.volume + 0.1),
      arrowdown: () => setVolume(now.volume - 0.1),
      m: mute,
      f: fullscreen,
      c: () => tracks.length && chooseTrack(track < 0 ? Math.min(lastTrack.current, tracks.length - 1) : -1),
      '<': () => setSpeed(SPEEDS[Math.max(SPEEDS.indexOf(prefs.speed) - 1, 0)]!),
      '>': () => setSpeed(SPEEDS[Math.min(SPEEDS.indexOf(prefs.speed) + 1, SPEEDS.length - 1)]!),
      home: () => seek(0),
      end: () => seek(now.duration),
    }
    const action = /^\d$/.test(key) ? () => seek((now.duration * +key) / 10) : actions[key]
    if (!action) return
    event.preventDefault()
    action()
  }

  // Chuột: bấm để phát hoặc dừng, bấm đúp để toàn màn hình.
  // Cảm ứng: chạm để hiện nút, chạm hai lần ở mép để tua.
  const onSurface = (event: PointerEvent) => {
    if (menu) return setMenu(undefined)
    if (event.pointerType === 'mouse') return event.button === 0 ? toggle() : undefined
    const area = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - area.left) / area.width
    const side = x < 0.35 ? -1 : x > 0.65 ? 1 : 0
    const now = Date.now()
    if (side && now - lastTap.current.at < 320 && lastTap.current.side === side) {
      lastTap.current = { at: now, side }
      return skip(side * 10)
    }
    lastTap.current = { at: now, side }
    if (awake && !paused) setAwake(false)
    else wake()
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDropping(false)
    void addSubtitle(event.dataTransfer.files[0])
  }

  const shown = awake || paused || menu !== undefined
  const silent = prefs.muted || prefs.volume === 0
  const percent = duration ? (time / duration) * 100 : 0

  return (
    <div
      ref={box}
      className="player"
      data-shown={shown || undefined}
      data-size={prefs.size}
      tabIndex={-1}
      role="region"
      aria-label="Trình phát video"
      onKeyDown={onKey}
      onPointerMove={(e) => e.pointerType === 'mouse' && wake()}
      onFocus={wake}
      onDragOver={(e) => {
        e.preventDefault()
        setDropping(true)
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDropping(false)}
      onDrop={onDrop}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        autoPlay
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => {
          const element = e.currentTarget
          setDuration(element.duration)
          element.playbackRate = prefs.speed
          const place = read<Record<string, number>>(PLACES, {})[id]
          if (place && place < element.duration) {
            element.currentTime = place
            say(`Xem tiếp từ ${clock(place)}`)
          }
        }}
        onPlay={() => {
          setPaused(false)
          wake()
        }}
        onPause={() => {
          setPaused(true)
          save()
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onProgress={(e) => {
          const { buffered: ranges, currentTime } = e.currentTarget
          for (let i = 0; i < ranges.length; i++)
            if (ranges.start(i) <= currentTime + 0.5 && ranges.end(i) >= currentTime) setBuffered(ranges.end(i))
        }}
        onWaiting={() => setWaiting(true)}
        onCanPlay={() => setWaiting(false)}
        onPlaying={() => setWaiting(false)}
        onSeeked={() => setWaiting(false)}
        onError={onFail}
      />
      <div
        className="surface"
        onPointerUp={onSurface}
        onDoubleClick={() => matchMedia('(hover: hover)').matches && fullscreen()}
      />

      {line && (
        <p className="subtitle">
          <span>{line}</span>
        </p>
      )}
      {waiting && <span className="spinner" role="status" aria-label="Đang tải video" />}
      {notice && (
        <p className="notice" key={notice.key} role="status">
          {notice.text}
        </p>
      )}
      {dropping && <p className="drop">Thả file .srt hoặc .vtt vào đây</p>}

      <div className="controls" inert={!shown}>
        <div className="timeline">
          <div className="rail" aria-hidden>
            <i style={{ width: `${duration ? (buffered / duration) * 100 : 0}%` }} />
            <b style={{ width: `${percent}%` }} />
          </div>
          {hover !== undefined && duration > 0 && (
            <output style={{ left: `clamp(26px, ${hover * 100}%, calc(100% - 26px))` }}>{clock(hover * duration)}</output>
          )}
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(time, duration || 1)}
            aria-label="Tua phim"
            aria-valuetext={`${clock(time)} trên ${clock(duration)}`}
            onChange={(e) => seek(+e.target.value)}
            onPointerMove={(e) => {
              const area = e.currentTarget.getBoundingClientRect()
              setHover(Math.min(Math.max((e.clientX - area.left) / area.width, 0), 1))
            }}
            onPointerLeave={() => setHover(undefined)}
          />
        </div>
        <div className="buttons">
          <button type="button" onClick={toggle} aria-label={paused ? 'Phát' : 'Dừng'}>
            {paused ? <Play /> : <Pause />}
          </button>
          <button type="button" onClick={() => skip(-10)} aria-label="Lùi 10 giây">
            <RotateCcw />
          </button>
          <button type="button" onClick={() => skip(10)} aria-label="Tới 10 giây">
            <RotateCw />
          </button>
          <div className="volume">
            <button type="button" onClick={mute} aria-label={silent ? 'Bật tiếng' : 'Tắt tiếng'}>
              {silent ? <VolumeX /> : <Volume2 />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={silent ? 0 : prefs.volume}
              style={{ '--fill': `${(silent ? 0 : prefs.volume) * 100}%` } as React.CSSProperties}
              aria-label="Âm lượng"
              onChange={(e) => setVolume(+e.target.value)}
            />
          </div>
          <span className="clock">
            {clock(time)} / {clock(duration)}
          </span>
          <span className="gap" />
          <button
            type="button"
            aria-label="Phụ đề"
            aria-expanded={menu === 'subtitles'}
            data-active={track >= 0 || undefined}
            onClick={() => setMenu(menu === 'subtitles' ? undefined : 'subtitles')}
          >
            <Captions />
          </button>
          <button
            type="button"
            aria-label="Tốc độ và cỡ chữ"
            aria-expanded={menu === 'settings'}
            onClick={() => setMenu(menu === 'settings' ? undefined : 'settings')}
          >
            <Settings />
          </button>
          {document.pictureInPictureEnabled && (
            <button type="button" className="pip" onClick={pip} aria-label="Cửa sổ nhỏ">
              <PictureInPicture2 />
            </button>
          )}
          <button type="button" onClick={fullscreen} aria-label={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}>
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>

      {menu === 'subtitles' && (
        <div className="menu" role="group" aria-label="Phụ đề">
          {[{ label: 'Tắt phụ đề' }, ...tracks].map((item, i) => (
            <button key={i} type="button" aria-pressed={track === i - 1} onClick={() => chooseTrack(i - 1)}>
              <Check aria-hidden /> <span>{item.label}</span>
            </button>
          ))}
          <button type="button" onClick={() => file.current!.click()}>
            <FileUp aria-hidden /> <span>Mở file .srt hoặc .vtt</span>
          </button>
          {track >= 0 && (
            <div className="stepper">
              <span>Lệch giờ</span>
              <button type="button" onClick={() => setDelay((d) => Math.round((d - 0.25) * 100) / 100)} aria-label="Phụ đề sớm hơn">
                −
              </button>
              <output>{delay.toLocaleString('vi', { signDisplay: 'exceptZero' })} giây</output>
              <button type="button" onClick={() => setDelay((d) => Math.round((d + 0.25) * 100) / 100)} aria-label="Phụ đề muộn hơn">
                +
              </button>
            </div>
          )}
        </div>
      )}
      {menu === 'settings' && (
        <div className="menu" role="group" aria-label="Tốc độ và cỡ chữ">
          <p>Tốc độ</p>
          <div className="options">
            {SPEEDS.map((speed) => (
              <button key={speed} type="button" aria-pressed={prefs.speed === speed} onClick={() => setSpeed(speed)}>
                {speed.toLocaleString('vi')}×
              </button>
            ))}
          </div>
          <p>Cỡ chữ phụ đề</p>
          <div className="options">
            {(Object.keys(SIZES) as Prefs['size'][]).map((size) => (
              <button key={size} type="button" aria-pressed={prefs.size === size} onClick={() => setPrefs({ ...prefs, size })}>
                {SIZES[size]}
              </button>
            ))}
          </div>
        </div>
      )}
      <input
        ref={file}
        id="file-phu-de"
        type="file"
        accept=".srt,.vtt"
        hidden
        onChange={(e) => {
          void addSubtitle(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
