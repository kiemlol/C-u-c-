# Enchanted Jade Valley — Stage 0

Prototype nghệ thuật riêng cho Map Redesign V2 của Sông Mơ. Đọc [CONCEPT.md](CONCEPT.md) để xem bố cục, bảng màu, cách tạo hình và tự đánh giá. Bản này chưa thay thế map game.

## Xem kết quả

- `renders/review-board.png`: bảng duyệt tổng hợp.
- `renders/overview-1080x1920.png`: toàn cảnh dọc.
- `renders/falls-1080x1920.png`: khe thác.
- `renders/botanical-1080x1920.png`: cận thực vật.
- `renders/craft-1080x1920.png`: nếp và mép giấy.
- `renders/game-1080x1920.png`: góc game, pitch 48°, short-side lens 28°.
- `renders/overview-1920x1080.png`: toàn cảnh ngang.
- `renders/validation.json`, `renders/capture.log`, `renders/build.log`: kiểm tra thực tế.

## Chạy độc lập

Node 22 trở lên:

```sh
npm ci
npm run dev
```

Mở `http://localhost:3004/` trên máy chạy server. Các nút chọn góc chỉ điều khiển camera viewer prototype. Phím H ẩn/hiện UI. `/review.html` là bảng duyệt ảnh tĩnh.

```sh
npm run build
node capture.cjs
```

Capture dùng Chromium hiện có ở `/usr/bin/chromium`, không cần tạo nhân vật hoặc dữ liệu game. Bundle production ở `dist/` có thể chạy bằng bất kỳ HTTP static server nào.

## Phạm vi và thư viện

`scene.js` hoàn toàn riêng. Không import source game hoặc dùng localStorage. Bản sao nguyên trạng của Papercraft 0.7.0 ở `vendor/lib`, giữ MIT trong `vendor/LICENSE`; không thay thư viện của Sông Mơ. Không có ảnh bên thứ ba hoặc ảnh sinh trong scene.

Nước và cảnh đang tĩnh theo phạm vi Stage 0. Đây là geometry để duyệt nghệ thuật, chưa benchmark hoặc tích hợp vào phòng 60 người. Không push GitHub hoặc triển khai Sites.
