import type { ReactNode } from 'react'
import { ApiError } from '../lib/tmdb'

export const Message = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => (
  <div className="message">
    <h1>{title}</h1>
    <p>{text}</p>
    {children}
  </div>
)

const REASONS: Record<string, [string, string]> = {
  invalid_key: ['Khóa TMDB không đúng', 'Kiểm tra lại biến TMDB_API_KEY trong phần cài đặt rồi triển khai lại trang.'],
  not_found: ['Không tìm thấy phim này', 'Phim có thể đã bị gỡ khỏi TMDB, hoặc đường dẫn bị sai.'],
  unreachable: ['TMDB phản hồi quá lâu', 'Chờ một chút rồi thử lại nhé.'],
}

export function Failure({ error, retry }: { error: Error; retry: () => void }) {
  const code = error instanceof ApiError ? error.code : ''
  const [title, text] = REASONS[code] ?? ['Chưa tải được dữ liệu', 'Kiểm tra kết nối mạng rồi thử lại nhé.']
  return (
    <Message title={title} text={text}>
      {code !== 'not_found' && (
        <button type="button" className="button" onClick={retry}>
          Thử lại
        </button>
      )}
    </Message>
  )
}
