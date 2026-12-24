export type Kind = 'movie' | 'tv'

export interface Title {
  /** `movie-123` và `tv-456` là phim trên TMDB, `mo-…` là phim trong kho mở. */
  id: string
  kind: Kind
  name: string
  originalName: string
  year?: number
  overview: string
  /** URL ảnh, hoặc `art:<tên>` cho tranh vẽ sẵn của kho mở. */
  poster?: string
  backdrop?: string
  rating?: number
  genres: string[]
}

export interface Person {
  name: string
  role: string
  photo?: string
}

export interface Provider {
  name: string
  logo?: string
  type: 'Gói thuê bao' | 'Miễn phí' | 'Thuê' | 'Mua'
}

export interface Picture {
  thumb: string
  full: string
}

export interface Keyword {
  id: string
  name: string
}

export interface TitleDetail extends Title {
  tagline?: string
  runtime?: number
  countries: string[]
  directors: string[]
  cast: Person[]
  seasons?: number
  episodes?: number
  /** Mã video YouTube của trailer chính thức. */
  trailer?: string
  images: Picture[]
  keywords: Keyword[]
  imdb?: string
  providers: Provider[]
  providersLink?: string
  /** Mã phim hết bản quyền hoặc giấy phép mở trên Internet Archive. */
  archiveId?: string
  /** Tên file MP4 trong mục đó, để phát bằng trình phát của trang. */
  archiveFile?: string
  clip?: Clip
  license?: string
  similar: Title[]
}

export interface Page {
  items: Title[]
  page: number
  totalPages: number
}

export interface Filters {
  kind: Kind
  genre: string
  country: string
  year: string
  /** Mã từ khóa. */
  keyword: string
  sort: 'popular' | 'newest' | 'oldest' | 'rating' | 'name'
}

export interface Shelf {
  id: string
  title: string
  items: Title[]
  ranked?: boolean
  /** Đường dẫn tới trang khám phá với bộ lọc tương ứng. */
  more?: string
}

export interface HomeData {
  hero: Title[]
  shelves: Shelf[]
}

export interface Subtitle {
  label: string
  /** Nội dung file .srt hoặc .vtt. */
  text: string
}

/** Đoạn phim ngắn đặt sẵn trong `public/clips`. */
export interface Clip {
  file: string
  label: string
  subtitles: Subtitle[]
}
