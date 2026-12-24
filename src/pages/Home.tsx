import { Hero } from '../components/Hero'
import { CinemaHero } from '../components/CinemaHero'
import { Failure } from '../components/Message'
import { Row } from '../components/Row'
import { getHome } from '../lib/catalog'
import { useLook } from '../lib/look'
import { useQuery } from '../lib/useQuery'
import { useTitle } from '../lib/useTitle'

export function Home() {
  useTitle()
  const look = useLook()
  const { data, error, retry } = useQuery('home', getHome)
  if (error) return <Failure error={error} retry={retry} />
  if (!data)
    return (
      <div aria-busy="true" aria-label="Đang tải trang chủ">
        <div className="hero shimmer" />
        <div className="row">
          <div className="track">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="card">
                <div className="frame poster shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  return (
    <>
      {data.hero.length > 0 &&
        (look === 'glass' ? (
          <CinemaHero items={data.hero} strip={(data.shelves[1] ?? data.shelves[0])?.items.filter((t) => t.id !== data.hero[0]?.id).slice(0, 8) ?? []} />
        ) : (
          <Hero items={data.hero} />
        ))}
      {data.shelves.map((shelf) => (
        <Row key={shelf.id} shelf={shelf} />
      ))}
    </>
  )
}
