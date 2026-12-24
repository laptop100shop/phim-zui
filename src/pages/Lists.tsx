import { Link } from 'react-router'
import { Grid } from '../components/Card'
import { Message } from '../components/Message'
import { useFavorites } from '../lib/favorites'
import { openFilms } from '../lib/library'
import { useTitle } from '../lib/useTitle'

export function Favorites() {
  useTitle('Yêu thích')
  const items = useFavorites()
  if (!items.length)
    return (
      <Message title="Chưa có phim yêu thích" text="Bấm hình trái tim trên phim bất kỳ để lưu vào đây. Danh sách nằm trong trình duyệt này.">
        <Link className="button" to="/kham-pha?loai=movie" viewTransition>
          Tìm phim để lưu
        </Link>
      </Message>
    )
  return (
    <div className="page">
      <h1>Yêu thích</h1>
      <p className="lead">{items.length} phim, lưu trong trình duyệt này.</p>
      <Grid items={items} />
    </div>
  )
}

export function OpenLibrary() {
  useTitle('Kho phim mở')
  return (
    <div className="page">
      <h1>Kho phim mở</h1>
      <p className="lead">
        Phim đã hết bản quyền tại Mỹ hoặc có giấy phép mở, xem trọn vẹn ngay trên trang qua Internet Archive.
      </p>
      <Grid items={openFilms()} />
    </div>
  )
}

export function NotFound() {
  useTitle('Không tìm thấy trang')
  return (
    <Message title="Không có trang này" text="Đường dẫn có thể đã đổi.">
      <Link className="button" to="/" viewTransition>
        Về trang chủ
      </Link>
    </Message>
  )
}
