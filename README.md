# Phim Zui

Trang khám phá phim cá nhân: banner lớn, các hàng phim, tìm kiếm không cần gõ dấu, bộ lọc thể loại, quốc gia và năm, trang chi tiết với trailer, diễn viên, nơi xem hợp pháp, và danh sách yêu thích.

Dữ liệu lấy từ [TMDB](https://www.themoviedb.org). Khi chưa có khóa TMDB, trang tự chạy bằng 25 phim mẫu đã hết bản quyền tại Mỹ hoặc có giấy phép mở.

Menu có các danh sách của TMDB (có tập mới hôm nay, đang chiếu rạp, sắp chiếu, thịnh hành, điểm cao), thể loại, quốc gia và năm. Ô tìm kiếm nhận cả mã IMDb (`tt0017136`), mã TMDB (`tmdb 19`) và đường dẫn dán từ hai trang đó.

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
npm install
cp .env.example .env   # rồi điền TMDB_API_KEY
npm run dev
```

## Giao diện

Bấm biểu tượng bảng màu trên thanh menu để đổi giữa Khung kính, Áp phích và Ban ngày. Trang chuyển ngay và nhớ lựa chọn trong trình duyệt.

Danh sách giao diện và bản mặc định nằm ở `src/lib/look.ts`. `src/styles/app.css` là nền chung (cũng là bản Áp phích), `glass.css` và `day.css` ghi đè cho hai bản còn lại. Muốn thêm giao diện, thêm một mục vào `LOOKS`, một file CSS theo `[data-look='…']` và một ô mẫu `data-swatch`.

## Đưa lên Vercel

1. Đẩy mã nguồn lên một kho GitHub riêng tư.
2. Vào https://vercel.com/new, chọn kho đó. Vercel tự nhận ra Vite, không cần chỉnh gì.
3. Ở mục Environment Variables, thêm `TMDB_API_KEY` rồi bấm Deploy.

Lấy khóa miễn phí tại https://www.themoviedb.org/settings/api. Trang nhận cả API Key lẫn API Read Access Token.

## Cấu trúc

- `api/tmdb.ts`: hàm máy chủ gọi TMDB, giữ kín khóa và lưu đệm kết quả.
- `src/lib/catalog.ts`: chỗ duy nhất giao diện lấy dữ liệu, chọn TMDB hoặc phim mẫu.
- `src/lib/library.ts`: kho phim mở, phát trọn vẹn qua Internet Archive.
- `src/lib/art.ts`: áp phích tự vẽ cho kho phim mở.
- `src/components/Player.tsx`: trình phát video. `src/lib/subtitles.ts` đọc phụ đề .srt và .vtt.
- `public/clips`: đoạn trích Sintel và Big Buck Bunny, © Blender Foundation, giấy phép CC BY 3.0 (đã nén lại). Phụ đề nằm ở `src/subtitles`.
- `public/stills`: ảnh cắt từ hai đoạn trích trên, cùng giấy phép.
- `src/pages`, `src/components`, `src/styles`: giao diện.

`npm test` chạy kiểm thử, `npm run build` kiểm tra kiểu rồi đóng gói.

## Phím tắt khi xem

| Phím | Việc |
| --- | --- |
| Cách, K | Phát hoặc dừng |
| ← → | Tua 5 giây |
| J, L | Tua 10 giây |
| 0 đến 9 | Nhảy tới 0% đến 90% |
| ↑ ↓, M | Âm lượng, tắt tiếng |
| C | Bật tắt phụ đề |
| < > | Đổi tốc độ |
| F | Toàn màn hình |


## KKPhim provider (Phase 3)

The KKPhim integration is a server-side read-only proxy at `/api/kkphim` and a
frontend service in `src/lib/kkphim.ts`. TMDB remains the source of movie
metadata; KKPhim is queried by TMDB ID to discover a matching catalog entry,
then by slug when full episode details are needed.

No KKPhim API key is required by this integration. The availability of a
playback URL does not establish redistribution rights; only use streams you
are authorized to embed or distribute.
