import { useSearchParams } from 'react-router'
import { Message } from '../components/Message'
import { Pager } from '../components/Pager'
import { getSearch } from '../lib/catalog'
import { useTitle } from '../lib/useTitle'

export function Search() {
  const query = (useSearchParams()[0].get('q') ?? '').trim()
  useTitle(query ? `Tìm “${query}”` : 'Tìm phim')
  if (!query) return <Message title="Bạn muốn xem phim gì?" text="Gõ tên phim, mã IMDb như tt0017136, hoặc dán đường dẫn từ IMDb hay TMDB." />
  return (
    <div className="page">
      <h1>Kết quả cho “{query}”</h1>
      <Pager
        key={query}
        cacheKey={`search:${query}`}
        load={(page) => getSearch(query, page)}
        empty={<Message title="Không thấy phim nào" text="Thử tên gốc của phim, gõ ngắn hơn, hoặc dùng mã IMDb." />}
      />
    </div>
  )
}
