/** Các danh sách có sẵn của TMDB, dùng cho menu và trang danh sách. */
export const LISTS = {
  'tap-moi': 'Có tập mới hôm nay',
  'dang-chieu': 'Đang chiếu rạp',
  'dang-phat': 'Phim bộ đang phát sóng',
  'sap-chieu': 'Sắp chiếu',
  'thinh-hanh': 'Thịnh hành tuần này',
  'phim-le-hay': 'Phim lẻ điểm cao',
  'phim-bo-hay': 'Phim bộ điểm cao',
}

export type ListSlug = keyof typeof LISTS
