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

Nước và cảnh đang tĩnh theo phạm vi Stage 0. Đây là geometry để duyệt nghệ thuật, chưa benchmark hoặc tích hợp vào phòng 60 người. Game chính chưa sử dụng prototype này. Bản test riêng được xuất bản trên Sites từ nhánh `codex/map-redesign-v2-stage-0`.

## Nối dài hạ lưu và điều khiển chạm — 12/12/2026

- Giữ nguyên source núi, hồ, đất sau hồ và vách/thác của commit `4ba9b3c`.
- `valley-extension.js` nối thêm 76 đơn vị về hạ lưu, từ z=44 đến z=120; đoạn sông cũ dài 51 đơn vị. Các lớp bờ giấy nối tiếp hai bên dòng sông.
- Bố trí thử 52 chỗ dưới thác (26 mỗi bờ) và giữ 8 khoảng đứng quanh hồ trên. Đây là dữ liệu bố trí, chưa phải tích hợp phòng 60 người, nhân vật, spawning hoặc navmesh. Nút **Xem 60 vị trí** hiện các vòng đánh dấu, mặc định tắt.
- Khoảng đứng hạ lưu bán kính 0,72 đơn vị; khoảng cách tâm nhỏ nhất đo được 2,573 đơn vị. Phân bố theo chiều dài đường bờ để tránh dồn chỗ ở các khúc cua.
- Một ngón xoay, hai ngón kéo để di chuyển, chụm/tách để thu phóng. Chuột: kéo trái xoay, kéo phải di chuyển, lăn để thu phóng. **Đặt lại góc** trả về preset đang chọn. **Toàn map** xem toàn tuyến; **Hạ lưu mới** xem phần nối dài. Các preset cũ giữ nguyên thông số, camera game chính không đổi.
- Chỉ render khi tương tác hoặc đổi kích thước; không thêm vòng render liên tục. Các mặt giấy mới được gộp theo material trong riêng phần mở rộng: 24 mesh / 24 geometry / 24 material được sử dụng / 122.072 tam giác thực tế từ geometry. Marker 60 chỗ dùng 1 InstancedMesh, mặc định không render.

Kiểm tra bằng `node validate-extension.mjs`: 52/52 khoảng đứng có nền trên toàn bộ 13 điểm lấy mẫu, độ chênh nền dưới 0,05; không có giá trị không hữu hạn, index ngoài phạm vi hoặc tam giác suy biến ở geometry mới. Mô phỏng sự kiện pointer chạy qua OrbitControls thật: xoay một ngón, zoom vào/ra, kéo hai ngón và hủy touch đều đạt. Kết quả ở `renders/valley-extension/validation.json`.

Giới hạn: managed preview không mở được relay cổng 4173; công cụ trình duyệt báo lỗi sandbox. Vì vậy chưa có ảnh render mới, chưa duyệt trực tiếp chất lượng hình ảnh trên điện thoại, chưa đo FPS/frame time/draw calls runtime hoặc thử 60 nhân vật thực tế. Kiểm tra geometry và pointer không thay thế nghiệm thu hình ảnh hoặc kiểm thử thiết bị thật. Hệ ánh sáng và vùng shadow cũ được giữ nguyên; chất lượng bóng ở hạ lưu xa cần được kiểm tra khi render khả dụng.
