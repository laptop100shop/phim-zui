import { countryName, GENRES, yearRange } from './taxonomy'
import { ApiError } from './tmdb'
import sintelEn from '../subtitles/sintel.en.vtt?raw'
import sintelVi from '../subtitles/sintel.vi.vtt?raw'
import type { ListSlug } from './lists'
import { parseLookup } from './lookup'
import type { Clip, Filters, HomeData, Kind, Page, Person, Shelf, Title, TitleDetail } from './types'

/**
 * Kho phim mở: phim đã hết bản quyền (tại Mỹ) hoặc phát hành với giấy phép mở.
 * Vừa là dữ liệu mẫu khi chưa có khoá TMDB, vừa là hàng phim xem được trọn vẹn.
 */
interface OpenFilm {
  slug: string
  kind?: Kind
  name: string
  original?: string
  year: number
  genres: string[]
  countries: string[]
  runtime?: number
  episodes?: number
  directors: string[]
  cast: Record<string, string>
  overview: string
  archiveId?: string
  archiveFile?: string
  license?: string
  /** Mã YouTube của trailer. */
  trailer?: string
  clip?: Clip
  imdb?: string
  keywords: string[]
  /** Ảnh cắt từ phim, đặt trong `public/stills`. */
  stills?: string[]
}

const FILMS: OpenFilm[] = [
  {
    slug: 'sintel', imdb: 'tt1727587', keywords: ['rồng', 'báo thù', 'phim ngắn'], stills: ['sintel-24', 'sintel-34', 'sintel-41', 'sintel-48', 'sintel-76', 'sintel-92'], trailer: 'HOfdboHvshg', name: 'Sintel', year: 2010, countries: ['NL'], runtime: 15,
    genres: ['hoat-hinh', 'ky-ao', 'phieu-luu'], directors: ['Colin Levy'],
    cast: { 'Halina Reijn': 'Sintel', 'Thom Hoffman': 'Pháp sư' },
    overview: 'Cô gái Sintel cứu một chú rồng con bị thương và đặt tên là Scales. Khi Scales bị một con rồng lớn bắt đi, cô băng qua sa mạc, rừng sâu và núi tuyết để tìm lại người bạn duy nhất của mình.',
    archiveId: 'Sintel', archiveFile: 'sintel-2048-stereo_512kb.mp4', license: 'Creative Commons Ghi công 3.0, © Blender Foundation',
    clip: {
      file: 'sintel', label: 'Đoạn trích 2 phút',
      subtitles: [{ label: 'Tiếng Việt', text: sintelVi }, { label: 'English', text: sintelEn }],
    },
  },
  {
    slug: 'metropolis', imdb: 'tt0017136', keywords: ['thành phố tương lai', 'người máy', 'phim câm'], trailer: 'sNGLrOc46Mg', name: 'Metropolis', year: 1927, countries: ['DE'], runtime: 153,
    genres: ['vien-tuong', 'chinh-kich'], directors: ['Fritz Lang'],
    cast: { 'Brigitte Helm': 'Maria', 'Alfred Abel': 'Joh Fredersen', 'Gustav Fröhlich': 'Freder', 'Rudolf Klein-Rogge': 'Rotwang' },
    overview: 'Trong thành phố tương lai, giới giàu sống trên những tòa tháp còn thợ thuyền vận hành máy móc dưới lòng đất. Con trai người cai trị đem lòng yêu cô gái của phía bên kia và phát hiện một người máy mang gương mặt cô.',
  },
  {
    slug: 'nosferatu', imdb: 'tt0013442', keywords: ['ma cà rồng', 'lâu đài', 'phim câm'], trailer: 'UPOtj74BrL8', name: 'Nosferatu', original: 'Nosferatu, eine Symphonie des Grauens', year: 1922, countries: ['DE'], runtime: 94,
    genres: ['kinh-di', 'ky-ao'], directors: ['F. W. Murnau'],
    cast: { 'Max Schreck': 'Bá tước Orlok', 'Gustav von Wangenheim': 'Hutter', 'Greta Schröder': 'Ellen', 'Alexander Granach': 'Knock' },
    overview: 'Chàng nhân viên nhà đất Hutter tới lâu đài hẻo lánh gặp Bá tước Orlok để bàn chuyện mua nhà. Vị khách hàng ấy ngủ trong quan tài, và đang chuẩn bị dọn đến ngay đối diện nhà anh.',
    archiveId: 'nosferatu_201508', archiveFile: 'dom-6567newnosferatu.mp4',
  },
  {
    slug: 'len-mat-trang', imdb: 'tt0000417', keywords: ['mặt trăng', 'du hành vũ trụ', 'phim câm', 'phim ngắn'], name: 'Chuyến du hành lên Mặt Trăng', original: 'Le Voyage dans la Lune', year: 1902, countries: ['FR'], runtime: 14,
    genres: ['vien-tuong', 'phieu-luu', 'ky-ao'], directors: ['Georges Méliès'],
    cast: { 'Georges Méliès': 'Giáo sư Barbenfouillis', 'Bleuette Bernon': 'Phoebe' },
    overview: 'Nhóm nhà thiên văn chui vào một viên đạn khổng lồ và bắn mình lên Mặt Trăng. Họ hạ cánh trúng mắt chị Hằng rồi chạm trán cư dân Selenite dưới lòng đất.',
  },
  {
    slug: 'the-general', imdb: 'tt0017925', keywords: ['tàu hỏa', 'nội chiến Mỹ', 'phim câm'], name: 'Đầu máy General', original: 'The General', year: 1926, countries: ['US'], runtime: 78,
    genres: ['hai', 'hanh-dong', 'chien-tranh'], directors: ['Buster Keaton', 'Clyde Bruckman'],
    cast: { 'Buster Keaton': 'Johnnie Gray', 'Marion Mack': 'Annabelle Lee' },
    overview: 'Thời Nội chiến Mỹ, người lái tàu Johnnie có hai tình yêu là cô Annabelle và đầu máy General. Khi cả hai cùng bị đánh cắp, anh một mình đuổi theo xuyên qua chiến tuyến.',
    archiveId: 'TheGeneral', archiveFile: 'The_General_512kb.mp4',
  },
  {
    slug: 'les-vampires', imdb: 'tt0006206', keywords: ['Paris', 'băng tội phạm', 'phim câm'], kind: 'tv', name: 'Băng Ma Cà Rồng', original: 'Les Vampires', year: 1915, countries: ['FR'], episodes: 10,
    genres: ['hinh-su', 'bi-an', 'giat-gan'], directors: ['Louis Feuillade'],
    cast: { Musidora: 'Irma Vep', 'Édouard Mathé': 'Philippe Guérande', 'Marcel Lévesque': 'Mazamette' },
    overview: 'Phóng viên Philippe Guérande lần theo một băng tội phạm bí ẩn đang khống chế Paris. Giữa những mái nhà ban đêm là Irma Vep, nữ đạo chích mặc đồ đen đã thành biểu tượng.',
    archiveId: 'les-vampires-1915', archiveFile: 'Les vampires (1915).mp4',
  },
  {
    slug: 'hoang-tu-achmed', imdb: 'tt0015532', keywords: ['cắt giấy', 'phép thuật', 'phim câm'], name: 'Cuộc phiêu lưu của Hoàng tử Achmed', original: 'Die Abenteuer des Prinzen Achmed', year: 1926, countries: ['DE'], runtime: 65,
    genres: ['hoat-hinh', 'phieu-luu', 'ky-ao'], directors: ['Lotte Reiniger'], cast: {},
    overview: 'Một phù thủy lừa hoàng tử Achmed cưỡi con ngựa bay tới những vùng đất xa lạ. Toàn bộ phim dựng từ hình cắt giấy, là một trong những phim hoạt hình dài lâu đời nhất còn lưu lại.',
  },
  {
    slug: 'safety-last', imdb: 'tt0014429', keywords: ['leo tường', 'cửa hàng', 'phim câm'], name: 'An toàn là trên hết', original: 'Safety Last!', year: 1923, countries: ['US'], runtime: 73,
    genres: ['hai', 'lang-man', 'giat-gan'], directors: ['Fred C. Newmeyer', 'Sam Taylor'],
    cast: { 'Harold Lloyd': 'Chàng trai', 'Mildred Davis': 'Cô gái', 'Bill Strother': 'Người bạn' },
    overview: 'Anh bán hàng muốn gây ấn tượng với người yêu nên bày trò leo tường tòa nhà cao tầng để quảng cáo cho cửa hàng. Kế hoạch đổ bể và chính anh phải leo, tới tận chiếc đồng hồ.',
  },
  {
    slug: 'caligari', imdb: 'tt0010323', keywords: ['thôi miên', 'hội chợ', 'phim câm'], trailer: 'AhrtZg_hMPw', name: 'Phòng khám của bác sĩ Caligari', original: 'Das Cabinet des Dr. Caligari', year: 1920, countries: ['DE'], runtime: 77,
    genres: ['kinh-di', 'bi-an', 'giat-gan'], directors: ['Robert Wiene'],
    cast: { 'Werner Krauss': 'Bác sĩ Caligari', 'Conrad Veidt': 'Cesare', 'Lil Dagover': 'Jane', 'Friedrich Feher': 'Francis' },
    overview: 'Một gã thôi miên mang tới hội chợ người mộng du Cesare có tài đoán trước cái chết. Rồi những lời tiên tri lần lượt thành sự thật trong thị trấn toàn đường xiên và bóng nhọn.',
    archiveId: 'the-cabinet-of-dr-caligari-1920', archiveFile: 'The Cabinet of Dr Caligari (1920).mp4',
  },
  {
    slug: 'the-gioi-da-mat', imdb: 'tt0016039', keywords: ['khủng long', 'thám hiểm', 'phim câm'], name: 'Thế giới đã mất', original: 'The Lost World', year: 1925, countries: ['US'],
    genres: ['phieu-luu', 'vien-tuong', 'ky-ao'], directors: ['Harry O. Hoyt'],
    cast: { 'Wallace Beery': 'Giáo sư Challenger', 'Bessie Love': 'Paula White', 'Lloyd Hughes': 'Ed Malone', 'Lewis Stone': 'John Roxton' },
    overview: 'Giáo sư Challenger dẫn đoàn thám hiểm tới cao nguyên Nam Mỹ nơi khủng long vẫn còn sống. Khủng long trong phim được quay tĩnh vật từng khung hình.',
  },
  {
    slug: 'sherlock-jr', imdb: 'tt0015324', keywords: ['thám tử', 'rạp chiếu phim', 'phim câm'], name: 'Sherlock Jr.', year: 1924, countries: ['US'], runtime: 45,
    genres: ['hai', 'bi-an', 'lang-man'], directors: ['Buster Keaton'],
    cast: { 'Buster Keaton': 'Người chiếu phim', 'Kathryn McGuire': 'Cô gái', 'Joe Keaton': 'Cha cô gái', 'Ward Crane': 'Kẻ tình địch' },
    overview: 'Anh chiếu phim bị đổ oan ăn trộm đồng hồ, ngủ gật trong ca làm rồi mơ mình bước thẳng vào màn ảnh và trở thành thám tử lừng danh.',
    archiveId: 'sherlock-jr.-1924', archiveFile: 'Sherlock Jr.1924.mp4',
  },
  {
    slug: 'big-buck-bunny', imdb: 'tt1254207', keywords: ['động vật', 'trả đũa', 'phim ngắn'], stills: ['big-buck-bunny-6', 'big-buck-bunny-16', 'big-buck-bunny-33', 'big-buck-bunny-42', 'big-buck-bunny-48', 'big-buck-bunny-54'], trailer: 'GJVwbyAY4Sk', name: 'Big Buck Bunny', year: 2008, countries: ['NL'], runtime: 10,
    genres: ['hoat-hinh', 'hai', 'gia-dinh'], directors: ['Sacha Goedegebure'], cast: {},
    overview: 'Một chú thỏ khổng lồ hiền lành bị ba con vật nhỏ phá đám không ngừng. Chịu hết nổi, chú quyết định bày bẫy đáp trả.',
    license: 'Creative Commons Ghi công 3.0, © Blender Foundation',
    clip: { file: 'big-buck-bunny', label: 'Đoạn mở đầu', subtitles: [] },
  },
  {
    slug: 'bong-ma-nha-hat', imdb: 'tt0016220', keywords: ['nhà hát', 'mặt nạ', 'Paris', 'phim câm'], name: 'Bóng ma trong nhà hát', original: 'The Phantom of the Opera', year: 1925, countries: ['US'], runtime: 93,
    genres: ['kinh-di', 'lang-man', 'am-nhac'], directors: ['Rupert Julian'],
    cast: { 'Lon Chaney': 'Erik, Bóng ma', 'Mary Philbin': 'Christine Daaé', 'Norman Kerry': 'Raoul de Chagny' },
    overview: 'Dưới hầm nhà hát Paris có một người đàn ông đeo mặt nạ, si mê giọng hát của Christine. Hắn đưa cô lên đỉnh cao và đòi cái giá là chính cô.',
    archiveId: 'ThePhantomoftheOpera', archiveFile: 'Phantom_of_the_Opera_512kb.mp4',
  },
  {
    slug: 'fantomas', keywords: ['Paris', 'mặt nạ', 'băng tội phạm', 'phim câm'], kind: 'tv', name: 'Fantômas', year: 1913, countries: ['FR'], episodes: 5,
    genres: ['hinh-su', 'bi-an', 'giat-gan'], directors: ['Louis Feuillade'],
    cast: { 'René Navarre': 'Fantômas', 'Edmund Breon': 'Thanh tra Juve', 'Georges Melchior': 'Jérôme Fandor' },
    overview: 'Fantômas có trăm gương mặt và luôn đi trước cảnh sát một bước. Thanh tra Juve cùng nhà báo Fandor theo dấu hắn khắp Paris qua năm phần phim.',
  },
  {
    slug: 'potemkin', imdb: 'tt0015648', keywords: ['tàu chiến', 'khởi nghĩa', 'phim câm'], name: 'Chiến hạm Potemkin', original: 'Bronenosets Potyomkin', year: 1925, countries: ['SU'], runtime: 75,
    genres: ['chinh-kich', 'lich-su', 'chien-tranh'], directors: ['Sergei Eisenstein'],
    cast: { 'Aleksandr Antonov': 'Vakulinchuk', 'Vladimir Barsky': 'Thuyền trưởng Golikov', 'Grigori Aleksandrov': 'Sĩ quan Gilyarovsky' },
    overview: 'Năm 1905, thủy thủ chiến hạm Potemkin nổi dậy sau khi bị ép ăn thịt có giòi. Người dân Odessa đổ ra bậc thềm lớn ủng hộ họ, và quân đội được lệnh nổ súng.',
  },
  {
    slug: 'dem-xac-song', imdb: 'tt0063350', keywords: ['xác sống', 'cố thủ', 'nông trại'], name: 'Đêm của những xác sống', original: 'Night of the Living Dead', year: 1968, countries: ['US'], runtime: 96,
    genres: ['kinh-di', 'giat-gan'], directors: ['George A. Romero'],
    cast: { 'Duane Jones': 'Ben', "Judith O'Dea": 'Barbra', 'Karl Hardman': 'Harry Cooper', 'Marilyn Eastman': 'Helen Cooper' },
    overview: 'Người chết bỗng sống dậy và săn người. Bảy người lạ cố thủ trong một căn nhà nông trại, nhưng mối nguy bên trong cũng lớn dần theo từng giờ.',
    archiveId: 'night-of-the-living-dead_1968', archiveFile: 'Night of the Living Dead - (1968).mp4',
  },
  {
    slug: 'ten-trom-bagdad', imdb: 'tt0015400', keywords: ['thảm bay', 'công chúa', 'phép thuật', 'phim câm'], name: 'Tên trộm thành Bagdad', original: 'The Thief of Bagdad', year: 1924, countries: ['US'],
    genres: ['phieu-luu', 'ky-ao', 'lang-man'], directors: ['Raoul Walsh'],
    cast: { 'Douglas Fairbanks': 'Tên trộm', 'Julanne Johnston': 'Công chúa', 'Anna May Wong': 'Nữ tì Mông Cổ' },
    overview: 'Một tên trộm giả làm hoàng tử để vào cung rồi phải lòng công chúa. Muốn cưới nàng, chàng phải lên đường tìm báu vật hiếm nhất thế gian, có cả thảm bay và ngựa thần.',
  },
  {
    slug: 'con-sot-vang', imdb: 'tt0015864', keywords: ['đào vàng', 'bão tuyết', 'phim câm'], name: 'Cơn sốt vàng', original: 'The Gold Rush', year: 1925, countries: ['US'], runtime: 95,
    genres: ['hai', 'phieu-luu', 'lang-man'], directors: ['Charlie Chaplin'],
    cast: { 'Charlie Chaplin': 'Gã lang thang', 'Georgia Hale': 'Georgia', 'Mack Swain': 'Big Jim McKay' },
    overview: 'Gã lang thang tới Alaska đào vàng và gặp bão tuyết, đói lả tới mức luộc giày để ăn. Trong căn nhà gỗ chênh vênh mép vực, anh vẫn mơ về cô gái ở quán rượu.',
  },
  {
    slug: 'tears-of-steel', keywords: ['người máy', 'Amsterdam', 'phim ngắn'], trailer: '-kQnR_39zDs', name: 'Tears of Steel', year: 2012, countries: ['NL'], runtime: 12,
    genres: ['vien-tuong', 'hanh-dong'], directors: ['Ian Hubert'],
    cast: { 'Derek de Lint': 'Thom già', 'Sergio Hasselbaink': 'Barley', 'Vanja Rukavina': 'Thom trẻ', 'Denise Rebergen': 'Celia' },
    overview: 'Một nhóm chiến binh và nhà khoa học tụ về Oude Kerk ở Amsterdam, dựng lại một ký ức cũ để cứu thế giới khỏi đội quân robot nổi loạn.',
  },
  {
    slug: 'the-kid', imdb: 'tt0012349', keywords: ['cha con', 'nghèo khó', 'phim câm'], trailer: 'rdICo5GAh5Y', name: 'Cậu nhóc', original: 'The Kid', year: 1921, countries: ['US'], runtime: 68,
    genres: ['hai', 'chinh-kich', 'gia-dinh'], directors: ['Charlie Chaplin'],
    cast: { 'Charlie Chaplin': 'Gã lang thang', 'Jackie Coogan': 'Cậu nhóc', 'Edna Purviance': 'Người mẹ' },
    overview: 'Gã lang thang nhặt được một đứa bé bị bỏ rơi và nuôi nó khôn lớn. Năm năm sau, hai cha con thành cặp bài trùng, cho tới ngày nhà chức trách tới đưa cậu nhóc đi.',
  },
  {
    slug: 'haxan', imdb: 'tt0013257', keywords: ['phù thủy', 'trung cổ', 'phim câm'], name: 'Häxan: Phù thủy qua các thời đại', original: 'Häxan', year: 1922, countries: ['SE'], runtime: 105,
    genres: ['kinh-di', 'tai-lieu', 'lich-su'], directors: ['Benjamin Christensen'],
    cast: { 'Benjamin Christensen': 'Quỷ dữ', 'Maren Pedersen': 'Bà phù thủy' },
    overview: 'Nửa tài liệu, nửa ác mộng: bộ phim lần lại nỗi sợ phù thủy từ thời Trung cổ với những cảnh dựng về lễ hội ma quỷ và các phiên tòa dị giáo.',
  },
  {
    slug: 'hai-van-dam', keywords: ['tàu ngầm', 'đại dương', 'phim câm'], name: 'Hai vạn dặm dưới biển', original: '20,000 Leagues Under the Sea', year: 1916, countries: ['US'], runtime: 105,
    genres: ['phieu-luu', 'vien-tuong', 'hanh-dong'], directors: ['Stuart Paton'],
    cast: { 'Allen Holubar': 'Thuyền trưởng Nemo' },
    overview: 'Đoàn săn quái vật biển phát hiện con quái vật thực ra là tàu ngầm Nautilus của thuyền trưởng Nemo. Đây là một trong những phim truyện đầu tiên quay dưới nước.',
  },
  {
    slug: 'co-xe-ma', imdb: 'tt0012364', keywords: ['giao thừa', 'hồn ma', 'phim câm'], name: 'Cỗ xe ma', original: 'Körkarlen', year: 1921, countries: ['SE'], runtime: 107,
    genres: ['chinh-kich', 'kinh-di', 'ky-ao'], directors: ['Victor Sjöström'],
    cast: { 'Victor Sjöström': 'David Holm', 'Hilda Borgström': 'Bà Holm', 'Tore Svennberg': 'Georges', 'Astrid Holm': 'Edit' },
    overview: 'Người cuối cùng chết trước giao thừa sẽ phải đánh cỗ xe của Thần Chết suốt năm sau. Đêm ấy, David Holm nghe tiếng bánh xe dừng lại bên mình.',
  },
  {
    slug: 'may-quay', imdb: 'tt0019760', keywords: ['thành phố', 'máy quay', 'phim câm'], trailer: 'BtTlgxtoqhg', name: 'Người đàn ông với chiếc máy quay', original: 'Chelovek s kino-apparatom', year: 1929, countries: ['SU'], runtime: 68,
    genres: ['tai-lieu'], directors: ['Dziga Vertov'], cast: { 'Mikhail Kaufman': 'Người quay phim' },
    overview: 'Một ngày của thành phố Xô viết qua ống kính của người quay phim leo trèo khắp nơi. Không lời dẫn, không diễn viên, chỉ có nhịp dựng táo bạo.',
  },
  {
    slug: 'elephants-dream', keywords: ['máy móc', 'siêu thực', 'phim ngắn'], name: 'Elephants Dream', year: 2006, countries: ['NL'], runtime: 11,
    genres: ['hoat-hinh', 'vien-tuong'], directors: ['Bassam Kurdali'],
    cast: { 'Tygo Gernandt': 'Proog', 'Cas Jansen': 'Emo' },
    overview: 'Ông Proog dẫn chàng trai Emo đi qua một cỗ máy khổng lồ vô tận. Nhưng có thật là hai người đang nhìn thấy cùng một thứ?',
  },
]

const genreName = (slug: string) => GENRES.find((g) => g.slug === slug)?.label ?? slug

const toTitle = (film: OpenFilm): Title => ({
  id: `mo-${film.slug}`,
  kind: film.kind ?? 'movie',
  name: film.name,
  originalName: film.original ?? film.name,
  year: film.year,
  overview: film.overview,
  poster: `art:${film.slug}`,
  backdrop: `art:${film.slug}`,
  genres: film.genres.map(genreName),
})

const pick = (test: (film: OpenFilm) => unknown) => FILMS.filter(test).map(toTitle)
const single = (items: Title[]): Page => ({ items, page: 1, totalPages: 1 })

/** Mã các phim xem được trọn vẹn ngay trong trang. */
export const playable: Record<string, true> = Object.fromEntries(
  FILMS.filter((f) => f.archiveId).map((f) => [`mo-${f.slug}`, true]),
)

export const openShelf = (): Shelf => ({
  id: 'kho-mo',
  title: 'Xem trọn vẹn, miễn phí',
  items: pick((f) => f.archiveId),
  more: '/kho-mo',
})

export const openFilms = () => pick((f) => f.archiveId)

export function home(): HomeData {
  const all = FILMS.map(toTitle)
  const genre = (slug: string, title: string): Shelf => ({
    id: slug,
    title,
    items: pick((f) => f.genres.includes(slug)),
    more: `/kham-pha?loai=movie&the-loai=${slug}`,
  })
  return {
    hero: all.slice(0, 6),
    shelves: [
      { id: 'top', title: 'Top 10 kinh điển', items: all.slice(0, 10), ranked: true },
      openShelf(),
      { id: 'trailer', title: 'Có trailer để xem thử', items: pick((f) => f.trailer) },
      genre('phieu-luu', 'Lên đường phiêu lưu'),
      genre('kinh-di', 'Kinh dị, xem nhớ bật đèn'),
      genre('hai', 'Cười không cần lời thoại'),
      genre('vien-tuong', 'Tương lai nhìn từ trăm năm trước'),
      genre('hoat-hinh', 'Hoạt hình'),
    ],
  }
}

export function discover(filters: Filters): Page {
  const range = yearRange(filters.year)
  const items = pick(
    (f) =>
      (f.kind ?? 'movie') === filters.kind &&
      (!filters.genre || f.genres.includes(filters.genre)) &&
      (!filters.country || f.countries.includes(filters.country)) &&
      (!filters.keyword || f.keywords.some((k) => plain(k).replaceAll(' ', '-') === filters.keyword)) &&
      (!range || (f.year >= range[0] && f.year <= range[1])),
  )
  if (filters.sort === 'newest') items.sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
  if (filters.sort === 'oldest') items.sort((a, b) => (a.year ?? 0) - (b.year ?? 0))
  if (filters.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  return single(items)
}

/** Phim mẫu không có lịch chiếu, nên mỗi danh sách chỉ lọc theo loại phim. */
export function list(slug: ListSlug): Page {
  const kind = { 'tap-moi': 'tv', 'dang-phat': 'tv', 'phim-bo-hay': 'tv', 'dang-chieu': 'movie', 'sap-chieu': 'movie', 'phim-le-hay': 'movie', 'thinh-hanh': '' }[slug]
  return single(pick((f) => !kind || (f.kind ?? 'movie') === kind))
}

/** Bỏ dấu tiếng Việt để gõ "co xe ma" vẫn ra "Cỗ xe ma". */
export const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase()

export function search(query: string): Page {
  const code = parseLookup(query)
  if (code) return single('imdb' in code ? pick((f) => f.imdb === code.imdb) : [])
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return single([])
  return single(
    pick((f) => {
      const text = plain(
        [f.name, f.original, f.year, ...f.directors, ...Object.keys(f.cast), ...f.keywords, ...f.countries.map(countryName)].join(' '),
      )
      return words.every((word) => text.includes(word))
    }),
  )
}

export function detail(id: string): TitleDetail {
  const film = FILMS.find((f) => `mo-${f.slug}` === id)
  if (!film) throw new ApiError('not_found')
  const cast: Person[] = Object.entries(film.cast).map(([name, role]) => ({ name, role }))
  const shared = (other: OpenFilm) => other.genres.filter((g) => film.genres.includes(g)).length
  return {
    ...toTitle(film),
    runtime: film.runtime,
    countries: film.countries,
    directors: film.directors,
    cast,
    episodes: film.episodes,
    providers: [],
    archiveId: film.archiveId,
    archiveFile: film.archiveFile,
    license: film.license ?? (film.archiveId && 'Phim đã hết bản quyền tại Mỹ'),
    trailer: film.trailer,
    clip: film.clip,
    images: (film.stills ?? []).map((name) => {
      const url = `${import.meta.env.BASE_URL}stills/${name}.jpg`
      return { thumb: url, full: url }
    }),
    keywords: film.keywords.map((name) => ({ id: plain(name).replaceAll(' ', '-'), name })),
    imdb: film.imdb,
    similar: FILMS.filter((f) => f !== film && shared(f))
      .sort((a, b) => shared(b) - shared(a))
      .slice(0, 12)
      .map(toTitle),
  }
}
