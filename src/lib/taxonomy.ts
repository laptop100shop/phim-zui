import type { Kind } from './types'

interface Genre {
  slug: string
  label: string
  movie?: number
  tv?: number
}

export const GENRES: Genre[] = [
  { slug: 'hanh-dong', label: 'Hành động', movie: 28, tv: 10759 },
  { slug: 'phieu-luu', label: 'Phiêu lưu', movie: 12 },
  { slug: 'hoat-hinh', label: 'Hoạt hình', movie: 16, tv: 16 },
  { slug: 'hai', label: 'Hài', movie: 35, tv: 35 },
  { slug: 'hinh-su', label: 'Hình sự', movie: 80, tv: 80 },
  { slug: 'tai-lieu', label: 'Tài liệu', movie: 99, tv: 99 },
  { slug: 'chinh-kich', label: 'Chính kịch', movie: 18, tv: 18 },
  { slug: 'gia-dinh', label: 'Gia đình', movie: 10751, tv: 10751 },
  { slug: 'ky-ao', label: 'Kỳ ảo', movie: 14 },
  { slug: 'lich-su', label: 'Lịch sử', movie: 36 },
  { slug: 'kinh-di', label: 'Kinh dị', movie: 27 },
  { slug: 'am-nhac', label: 'Âm nhạc', movie: 10402 },
  { slug: 'bi-an', label: 'Bí ẩn', movie: 9648, tv: 9648 },
  { slug: 'lang-man', label: 'Lãng mạn', movie: 10749 },
  { slug: 'vien-tuong', label: 'Viễn tưởng', movie: 878, tv: 10765 },
  { slug: 'giat-gan', label: 'Giật gân', movie: 53 },
  { slug: 'chien-tranh', label: 'Chiến tranh', movie: 10752, tv: 10768 },
  { slug: 'mien-tay', label: 'Miền Tây', movie: 37, tv: 37 },
]

export const genresFor = (kind: Kind) => GENRES.filter((genre) => genre[kind])

export const genreLabel = (kind: Kind, id: number) =>
  GENRES.find((genre) => genre[kind] === id)?.label

export const COUNTRIES: Record<string, string> = {
  VN: 'Việt Nam',
  KR: 'Hàn Quốc',
  CN: 'Trung Quốc',
  JP: 'Nhật Bản',
  TH: 'Thái Lan',
  HK: 'Hồng Kông',
  TW: 'Đài Loan',
  US: 'Mỹ',
  GB: 'Anh',
  FR: 'Pháp',
  DE: 'Đức',
  IN: 'Ấn Độ',
  NL: 'Hà Lan',
  SE: 'Thụy Điển',
  RU: 'Nga',
  SU: 'Liên Xô',
  ES: 'Tây Ban Nha',
  IT: 'Ý',
}

const regionNames = new Intl.DisplayNames(['vi'], { type: 'region' })

export function countryName(code: string) {
  if (COUNTRIES[code]) return COUNTRIES[code]
  try {
    return regionNames.of(code) ?? code
  } catch {
    return code
  }
}

/** Mười năm gần nhất, sau đó gộp theo thập niên. Giá trị: `2026` hoặc `1990s`. */
export function yearOptions(now = new Date().getFullYear()) {
  const recent = Array.from({ length: 10 }, (_, i) => String(now - i))
  const decades: string[] = []
  for (let d = Math.floor((now - 10) / 10) * 10; d >= 1900; d -= 10) decades.push(`${d}s`)
  return [...recent, ...decades]
}

export const yearLabel = (value: string) =>
  value.endsWith('s') ? `Thập niên ${value.slice(0, 4)}` : value

export function yearRange(value: string): [number, number] | undefined {
  const match = /^(\d{4})(s?)$/.exec(value)
  if (!match) return undefined
  const from = Number(match[1])
  return [from, match[2] ? from + 9 : from]
}
