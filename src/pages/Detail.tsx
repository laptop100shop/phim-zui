import { Clapperboard, ExternalLink, Play, Scissors, Star } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { FavoriteButton, formatRating } from '../components/Card'
import { Failure } from '../components/Message'
import { Backdrop, Poster } from '../components/Poster'
import { Gallery } from '../components/Gallery'
import { RailLinks } from '../components/Rail'
import { Row, Scroller } from '../components/Row'
import { clipVideo, filmVideo, Theater, trailerVideo } from '../components/Theater'
import { getDetail } from '../lib/catalog'
import { useAmbient, useLook } from '../lib/look'
import { countryName } from '../lib/taxonomy'
import type { TitleDetail } from '../lib/types'
import { useQuery } from '../lib/useQuery'
import { useTitle } from '../lib/useTitle'

const duration = (minutes: number) =>
  minutes < 60 ? `${minutes} phút` : `${Math.floor(minutes / 60)} giờ${minutes % 60 ? ` ${minutes % 60} phút` : ''}`

export function Detail() {
  const { id = '' } = useParams()
  const { data, error, retry } = useQuery(`detail:${id}`, () => getDetail(id))
  useTitle(data?.name)
  useAmbient(data)
  if (error) return <Failure error={error} retry={retry} />
  if (!data)
    return (
      <div className="detail" aria-busy="true" aria-label="Đang tải phim">
        <div className="detail-art shimmer" />
        <div className="detail-main">
          <div className="detail-poster">
            <div className="poster shimmer" />
          </div>
        </div>
      </div>
    )
  return <Loaded key={id} title={data} />
}

function Loaded({ title }: { title: TitleDetail }) {
  const [params, setParams] = useSearchParams()
  const look = useLook()
  const [opened, setOpened] = useState<'trailer' | 'clip'>()
  const film = filmVideo(title)
  const trailer = trailerVideo(title)
  const clip = clipVideo(title)
  // Bản xem trước không tải được phim từ Internet Archive nên phát đoạn trích đi kèm.
  const watch = import.meta.env.MODE === 'demo' && clip ? clip : film
  const video =
    film && params.has('xem') ? watch : opened === 'clip' ? clip : opened === 'trailer' ? trailer : undefined
  const close = useCallback(() => {
    setOpened(undefined)
    setParams({}, { replace: true, preventScrollReset: true })
  }, [setParams])

  const facts = [
    title.year,
    title.runtime && duration(title.runtime),
    title.seasons && `${title.seasons} mùa`,
    title.episodes && `${title.episodes} tập`,
    title.countries.map(countryName).join(', '),
  ].filter(Boolean)

  const sections: [string, string][] = [
    ['dien-vien', title.cast.length ? 'Diễn viên' : ''],
    ['hinh-anh', title.images.length ? 'Hình ảnh' : ''],
    ['tuong-tu', title.similar.length ? 'Phim tương tự' : ''],
  ]

  return (
    <>
      {look === 'glass' && <RailLinks sections={sections.filter(([, label]) => label)} />}
      <article className="detail">
        <div className="detail-art">
          <Backdrop title={title} eager />
        </div>
        <div className="detail-main">
          <div className="detail-poster">
            <Poster title={title} eager />
          </div>
          <div className="detail-copy">
            <h1 className={title.name.length > 24 ? 'long' : undefined}>{title.name}</h1>
            {title.originalName !== title.name && <p className="original">{title.originalName}</p>}
            <p className="facts">
              {title.rating && (
                <span className="score">
                  <Star aria-hidden /> {formatRating(title.rating)}
                </span>
              )}
              {facts.map((fact) => (
                <span key={String(fact)}>{fact}</span>
              ))}
            </p>
            <div className="actions">
              {film && (
                <button
                  type="button"
                  className="button"
                  onClick={() => setParams({ xem: '1' }, { replace: true, preventScrollReset: true })}
                >
                  <Play aria-hidden /> Xem phim
                </button>
              )}
              {trailer && (
                <button type="button" className={film ? 'button quiet' : 'button'} onClick={() => setOpened('trailer')}>
                  <Clapperboard aria-hidden /> Xem trailer
                </button>
              )}
              {title.clip && (
                <button type="button" className="button quiet" onClick={() => setOpened('clip')}>
                  <Scissors aria-hidden /> {title.clip.label}
                </button>
              )}
              <FavoriteButton title={title} labelled />
            </div>
            {title.tagline && <p className="tagline">{title.tagline}</p>}
            <p className="overview">{title.overview || 'Phim này chưa có phần giới thiệu.'}</p>
            <dl>
              {title.directors.length > 0 && (
                <>
                  <dt>{title.id.startsWith('tv-') ? 'Sáng tạo' : 'Đạo diễn'}</dt>
                  <dd>{title.directors.join(', ')}</dd>
                </>
              )}
              {title.genres.length > 0 && (
                <>
                  <dt>Thể loại</dt>
                  <dd>{title.genres.join(', ')}</dd>
                </>
              )}
              {(title.imdb || !title.id.startsWith('mo-')) && (
                <>
                  <dt>Xem thêm trên</dt>
                  <dd className="links">
                    {title.imdb && (
                      <a href={`https://www.imdb.com/title/${title.imdb}/`} target="_blank" rel="noreferrer">
                        IMDb
                      </a>
                    )}
                    {!title.id.startsWith('mo-') && (
                      <a
                        href={`https://www.themoviedb.org/${title.id.replace('-', '/')}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        TMDB
                      </a>
                    )}
                  </dd>
                </>
              )}
              {title.license && (
                <>
                  <dt>Bản quyền</dt>
                  <dd>{title.license}</dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </article>

      <WhereToWatch title={title} />

      {title.cast.length > 0 && (
        <section className="row" id="dien-vien">
          <div className="row-head">
            <h2>Diễn viên</h2>
          </div>
          <Scroller label="Diễn viên">
            {title.cast.map((person, i) => (
              <figure className="person" key={`${person.name}${i}`}>
                <span className="face">
                  {person.photo ? (
                    <img src={person.photo} alt="" loading="lazy" />
                  ) : (
                    person.name
                      .split(' ')
                      .filter((_, n, all) => n === 0 || n === all.length - 1)
                      .map((word) => word[0])
                      .join('')
                  )}
                </span>
                <figcaption>
                  <b>{person.name}</b>
                  <small>{person.role}</small>
                </figcaption>
              </figure>
            ))}
          </Scroller>
        </section>
      )}

      {title.images.length > 0 && <Gallery name={title.name} images={title.images} />}

      {title.keywords.length > 0 && (
        <section className="tags">
          <h2>Từ khóa</h2>
          {title.keywords.map((k) => (
            <Link
              key={k.id}
              to={`/kham-pha?${new URLSearchParams({ loai: title.kind, 'tu-khoa': k.id, ten: k.name })}`}
              viewTransition
            >
              {k.name}
            </Link>
          ))}
        </section>
      )}

      {title.similar.length > 0 && (
        <Row shelf={{ id: 'tuong-tu', title: 'Có thể bạn cũng thích', items: title.similar }} />
      )}
      {video && <Theater key={video.id} video={video} onClose={close} />}
    </>
  )
}

function WhereToWatch({ title }: { title: TitleDetail }) {
  if (title.id.startsWith('mo-') && !title.archiveId) return null
  return (
    <section className="where">
      <h2>Xem ở đâu</h2>
      {title.archiveId ? (
        <a href={`https://archive.org/details/${title.archiveId}`} target="_blank" rel="noreferrer">
          <b>Internet Archive</b>
          <small>Miễn phí</small>
          <ExternalLink aria-hidden />
        </a>
      ) : title.providers.length ? (
        <>
          {title.providers.map((p) => (
            <a key={p.name} href={title.providersLink} target="_blank" rel="noreferrer">
              {p.logo && <img src={p.logo} alt="" width={40} height={40} loading="lazy" />}
              <b>{p.name}</b>
              <small>{p.type}</small>
            </a>
          ))}
          <p>Theo dữ liệu JustWatch cho Việt Nam.</p>
        </>
      ) : (
        <p>JustWatch chưa ghi nhận nơi xem phim này tại Việt Nam.</p>
      )}
    </section>
  )
}
