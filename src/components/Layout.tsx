import { Film, Heart, House, LayoutGrid, Search, Tv } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useSearchParams } from 'react-router'
import { getSearch, useSampleMode } from '../lib/catalog'
import { useLook } from '../lib/look'
import type { Title } from '../lib/types'
import { prefetch } from '../lib/useQuery'
import { Message } from './Message'
import { Poster } from './Poster'
import { LookSwitcher } from './LookSwitcher'
import { Mark, Rail } from './Rail'
import { TopNav } from './TopNav'

export function Layout({ failed = false }: { failed?: boolean }) {
  const { pathname, search } = useLocation()
  const kind = new URLSearchParams(search).get('loai')
  const glass = useLook() === 'glass'
  const browsing = pathname === '/kham-pha'
  const current = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {})

  return (
    <>
      <a className="skip" href="#noi-dung">
        Tới nội dung chính
      </a>
      <div className="shell">
        <div className="pane">
          <div className="frost" aria-hidden>
            <canvas width={96} height={60} />
          </div>
          <header className="topbar">
            <Link to="/" className="brand" viewTransition aria-label="Phim Zui, về trang chủ">
              {glass ? (
                <Mark />
              ) : (
                <>
                  Phim <b>Zui</b>
                </>
              )}
            </Link>
            <TopNav />
            <SearchBox />
            <LookSwitcher />
            <NavLink to="/yeu-thich" className="icon-link" viewTransition aria-label="Phim yêu thích">
              <Heart />
            </NavLink>
          </header>

          <main id="noi-dung" tabIndex={-1}>
            {failed ? <Message title="Trang gặp lỗi" text="Tải lại trang giúp mình nhé." /> : <Outlet />}
          </main>

          <Footer />
          {glass && <Rail />}
        </div>
      </div>

      <nav className="tabbar" aria-label="Điều hướng nhanh">
        <NavLink to="/" viewTransition>
          <House />
          Trang chủ
        </NavLink>
        <Link to="/kham-pha?loai=movie" viewTransition {...current(browsing && kind !== 'tv')}>
          <Film />
          Phim lẻ
        </Link>
        <Link to="/kham-pha?loai=tv" viewTransition {...current(browsing && kind === 'tv')}>
          <Tv />
          Phim bộ
        </Link>
        <NavLink
          to="/danh-muc"
          viewTransition
          {...current(pathname.startsWith('/danh-sach') || pathname === '/kho-mo')}
        >
          <LayoutGrid />
          Danh mục
        </NavLink>
        <NavLink to="/yeu-thich" viewTransition>
          <Heart />
          Yêu thích
        </NavLink>
      </nav>
      {/* Lần tải trang đầu luôn có key "default", nên nhớ vị trí cuộn theo đường dẫn. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname + l.search : l.key)} />
    </>
  )
}

function SearchBox() {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const urlQuery = location.pathname === '/tim-kiem' ? (params.get('q') ?? '') : ''
  const [text, setText] = useState(urlQuery)
  const [open, setOpen] = useState(false)
  const [found, setFound] = useState<{ query: string; items: Title[] }>()
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const query = text.trim()

  useEffect(() => {
    setText(urlQuery)
    setOpen(false)
  }, [location.key, urlQuery])

  useEffect(() => {
    if (query.length < 2 || !open) return
    let active = true
    const timer = setTimeout(() => {
      prefetch(`search:${query}:1`, () => getSearch(query, 1)).then(
        (page) => active && setFound({ query, items: page.items.slice(0, 6) }),
        () => active && setFound(undefined),
      )
    }, 250)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, open])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest('input, select, textarea, dialog')
      if (event.key === '/' && !typing) {
        event.preventDefault()
        input.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!form.current?.contains(event.target as Node)) setOpen(false)
    }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onPointer)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onPointer)
    }
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!query) return input.current?.focus()
    input.current?.blur()
    setOpen(false)
    navigate(`/tim-kiem?${new URLSearchParams({ q: query })}`, { viewTransition: true })
  }

  const showing = open && query.length >= 2 && found
  return (
    <form
      ref={form}
      className="searchbox"
      role="search"
      onSubmit={submit}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <Search aria-hidden />
      <input
        ref={input}
        id="tim-phim"
        type="search"
        value={text}
        placeholder="Tên phim, mã IMDb…"
        aria-label="Tìm phim"
        autoComplete="off"
        enterKeyHint="search"
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value)
          setOpen(true)
        }}
      />
      {showing && (
        <div className="suggest">
          {found.items.map((title) => (
            <Link key={title.id} to={`/phim/${title.id}`} viewTransition>
              <Poster title={title} bare />
              <span>
                <b>{title.name}</b>
                <small>{[title.year, title.kind === 'tv' ? 'Phim bộ' : 'Phim lẻ'].filter(Boolean).join(', ')}</small>
              </span>
            </Link>
          ))}
          {found.items.length ? (
            <button type="submit">Xem tất cả kết quả</button>
          ) : (
            found.query === query && <p>Không thấy phim nào tên “{query}”.</p>
          )}
        </div>
      )}
    </form>
  )
}

function Footer() {
  const sample = useSampleMode()
  return (
    <footer className="footer">
      <p className="brand">
        Phim <b>Zui</b>
      </p>
      <div>
        {sample ? (
          <p>
            Đang chạy bằng dữ liệu mẫu gồm các phim đã hết bản quyền tại Mỹ hoặc có giấy phép mở. Áp phích là tranh tự
            vẽ.
          </p>
        ) : (
          <p className="tmdb">
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" aria-label="TMDB">
              <TmdbLogo />
            </a>
            <span>
              This product uses the TMDB API but is not endorsed or certified by TMDB. Dữ liệu nơi xem phim do JustWatch
              cung cấp.
            </span>
          </p>
        )}
      </div>
    </footer>
  )
}

const TmdbLogo = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden width="44" height="44">
    <path
      fill="currentColor"
      d="M6.62 12a2.291 2.291 0 0 1 2.292-2.295h-.013A2.291 2.291 0 0 1 11.189 12a2.291 2.291 0 0 1-2.29 2.291h.013A2.291 2.291 0 0 1 6.62 12zm10.72-4.062h4.266a2.291 2.291 0 0 0 2.29-2.291 2.291 2.291 0 0 0-2.29-2.296H17.34a2.291 2.291 0 0 0-2.291 2.296 2.291 2.291 0 0 0 2.29 2.29zM2.688 20.645h8.285a2.291 2.291 0 0 0 2.291-2.292 2.291 2.291 0 0 0-2.29-2.295H2.687a2.291 2.291 0 0 0-2.291 2.295 2.291 2.291 0 0 0 2.29 2.292zm10.881-6.354h.81l1.894-4.586H15.19l-1.154 3.008h-.013l-1.135-3.008h-1.154zm4.208 0h1.011V9.705h-1.011zm2.878 0h3.235v-.93h-2.223v-.933h1.99v-.934h-1.99v-.855h2.107v-.934h-3.112zM1.31 7.941h1.01V4.247h1.31v-.895H0v.895h1.31zm3.747 0h1.011V5.959h1.958v1.984h1.011v-4.59h-1.01v1.711H6.061V3.351H5.057zm5.348 0h3.242v-.933H11.41v-.934h1.99v-.933h-1.99v-.856h2.107v-.934h-3.112zM.162 14.296h1.005v-3.52h.013l1.167 3.52h.765l1.206-3.52h.013v3.52h1.011v-4.59H3.82L2.755 12.7h-.013L1.686 9.705H.156zm14.534 6.353h1.641a3.188 3.188 0 0 0 .98-.149 2.531 2.531 0 0 0 .824-.437 2.123 2.123 0 0 0 .567-.713 2.193 2.193 0 0 0 .223-.983 2.399 2.399 0 0 0-.218-1.07 1.958 1.958 0 0 0-.586-.716 2.405 2.405 0 0 0-.873-.392 4.349 4.349 0 0 0-1.046-.13h-1.519zm1.013-3.656h.596a2.26 2.26 0 0 1 .606.08 1.514 1.514 0 0 1 .503.244 1.167 1.167 0 0 1 .34.412 1.28 1.28 0 0 1 .13.587 1.546 1.546 0 0 1-.13.658 1.127 1.127 0 0 1-.347.433 1.41 1.41 0 0 1-.518.238 2.797 2.797 0 0 1-.649.07h-.538zm4.686 3.656h1.88a2.997 2.997 0 0 0 .613-.064 1.735 1.735 0 0 0 .554-.214 1.221 1.221 0 0 0 .402-.39 1.105 1.105 0 0 0 .155-.606 1.188 1.188 0 0 0-.071-.415 1.01 1.01 0 0 0-.204-.34 1.087 1.087 0 0 0-.317-.24 1.297 1.297 0 0 0-.413-.13v-.012a1.203 1.203 0 0 0 .575-.366.962.962 0 0 0 .216-.648 1.081 1.081 0 0 0-.149-.603 1.022 1.022 0 0 0-.389-.354 1.673 1.673 0 0 0-.54-.169 4.463 4.463 0 0 0-.6-.041h-1.712zm1.011-3.734h.687a1.4 1.4 0 0 1 .24.022.748.748 0 0 1 .22.075.432.432 0 0 1 .16.147.418.418 0 0 1 .061.236.47.47 0 0 1-.055.233.433.433 0 0 1-.146.156.62.62 0 0 1-.204.084 1.058 1.058 0 0 1-.23.026h-.745zm0 1.835h.765a1.96 1.96 0 0 1 .266.02 1.015 1.015 0 0 1 .26.07.519.519 0 0 1 .204.152.406.406 0 0 1 .08.26.481.481 0 0 1-.06.253.519.519 0 0 1-.16.168.62.62 0 0 1-.217.09 1.155 1.155 0 0 1-.237.027H21.4z"
    />
  </svg>
)
