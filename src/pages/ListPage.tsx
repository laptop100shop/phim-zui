import { Link, useParams } from 'react-router'
import { Message } from '../components/Message'
import { Pager } from '../components/Pager'
import { getList, useSampleMode } from '../lib/catalog'
import { LISTS, type ListSlug } from '../lib/lists'
import { useTitle } from '../lib/useTitle'
import { NotFound } from './Lists'

export function ListPage() {
  const { slug = '' } = useParams()
  return Object.hasOwn(LISTS, slug) ? <Listing slug={slug as ListSlug} /> : <NotFound />
}

function Listing({ slug }: { slug: ListSlug }) {
  const sample = useSampleMode()
  useTitle(LISTS[slug])
  return (
    <div className="page">
      <h1>{LISTS[slug]}</h1>
      <nav className="chips" aria-label="Danh sách khác">
        {Object.entries(LISTS).map(([key, label]) => (
          <Link key={key} to={`/danh-sach/${key}`} viewTransition aria-current={key === slug ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <p className="sample">
        {sample && 'Đang hiện phim mẫu, chưa phải lịch chiếu thật. Có key TMDB thì danh sách này tự lấy phim mới mỗi ngày.'}
      </p>
      <Pager
        key={slug}
        cacheKey={`list:${slug}`}
        load={(page) => getList(slug, page)}
        empty={<Message title="Danh sách đang trống" text="Chọn một danh sách khác phía trên nhé." />}
      />
    </div>
  )
}
