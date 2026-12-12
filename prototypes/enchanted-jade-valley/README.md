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

Giới hạn của bản nối dài đầu tiên (trước cải tạo cảnh quan bên dưới): managed preview không mở được relay cổng 4173; công cụ trình duyệt báo lỗi sandbox. Vì vậy chưa có ảnh render mới, chưa duyệt trực tiếp chất lượng hình ảnh trên điện thoại, chưa đo FPS/frame time/draw calls runtime hoặc thử 60 nhân vật thực tế. Kiểm tra geometry và pointer không thay thế nghiệm thu hình ảnh hoặc kiểm thử thiết bị thật. Hệ ánh sáng và vùng shadow cũ được giữ nguyên; chất lượng bóng ở hạ lưu xa cần được kiểm tra khi render khả dụng.

## Cảnh quan hạ lưu — bản chỉnh sửa sau đánh giá hình ảnh

**Phạm vi:** chỉ phần hạ lưu mới. Giữ nguyên 52 + 8 vị trí bố trí, núi, hồ, đất quanh hồ, vách/thác, thực vật cũ, nước cũ, ánh sáng và các preset cũ. Không sửa game chính hoặc tích hợp hệ thống người chơi.

**Tạo hình:** thay bốn dải đồi có đầu cắt đột ngột bằng trường cao độ liên tục trên các tờ giấy bờ sông, có gò, khe chuyển tiếp và đỉnh lệch. Giới hạn độ dịch dọc ở bờ ngoài để các đường offset không tự cuộn ngược trong khúc cua. Các mảng cỏ được đặt theo bề mặt giấy thực tế bằng raycast để tránh cắt xuyên địa hình.

**Ba vùng:** vườn lá rộng / liễu, khúc sông tre, bãi đá / thảm hoa. Có 14 cây lá rộng với cành và rosette lá giấy uốn, 4 cây liễu rủ, 6 cụm tre (30 thân có đốt giấy), 17 bụi cây, 82 vỏ đá giấy lớn nhỏ, 34 cụm hoa và 39 cụm cỏ. Đá là các mặt giấy ghép có cạnh gấp và hai lớp nắp mỏng, không dùng khối ico đổi màu. Cây tùng và hoa đào cũ không đổi công thức. Bảng màu tiếp tục dùng các mực xanh, đá xám nâu, kem, vàng nhạt và hồng hiện có.

**Vòng duyệt:** đã xem render toàn cảnh, vườn cây, rừng tre, bãi đá/hoa và cận cảnh. Sau vòng đầu đã sửa đất bị cuộn ở cua, đưa lớp cỏ về đúng bề mặt, gom tán cây thành cụm, thay dãy đá đều bằng các bãi sỏi không đều. Kiểm tra khoảng đứng phát hiện lá liễu lấn chỗ; đã đổi vị trí và kiểm tra lại. Không dùng cây để che các lỗi mép đất đã phát hiện.

**Ảnh thật:** [Bảng duyệt trước/sau](downstream-review.html), [bảng ảnh tổng hợp](renders/downstream-landscape/comparison-board.png). Có 8 góc trước và 8 góc sau, gồm dọc 1080×1920, ngang 1920×1080, ba vùng hạ lưu, cận cấu trúc giấy và hồ/vách/thác. Các cặp dùng cùng camera và ánh sáng.

**Kiểm tra:**

- `node validate-extension.mjs`: 52/52 khoảng đứng đạt 13 mẫu nền và khoảng không cao 3,6 đơn vị, không cây/đá lấn chỗ; không NaN/Infinity, index sai hoặc tam giác suy biến ở geometry mới. Khoảng cách tâm tối thiểu 2,573 đơn vị.
- `node capture-downstream.cjs`, `PHASE=before node capture-downstream.cjs` (chạy baseline trước khi sửa): render qua Chromium có sẵn của dự án; không lỗi console/page.
- `node validate-downstream-browser.cjs`: Chrome giả lập 390×844 nhận touch qua CDP; xoay, zoom vào/ra, pan hai ngón, chọn vùng, đặt lại góc, marker và ẩn/hiện UI đều đạt. Đã đợi animation frame giữa touch để tránh kiểm thử trên sự kiện còn đang được trình duyệt gom.
- `python compare-downstream.py`: 894 mesh kế thừa có chữ ký geometry/material/transform giống hệt. Ảnh cận hồ/vách/thác khác 13/2.073.600 pixel, sai khác kênh tối đa 24/255; không khẳng định khung này giống tuyệt đối từng pixel.
- `npm run build`, `git diff --check`: đạt. Thư viện Papercraft không thay đổi.

| Chỉ số thực tế | Trước | Sau |
| --- | ---: | ---: |
| Mesh toàn scene | 919 | 949 |
| Tam giác geometry toàn scene | 1.453.232 | 1.786.172 |
| Material được dùng toàn scene | 271 | 276 |
| Mesh / geometry hạ lưu | 24 / 24 | 54 / 54 |
| Material được dùng trong hạ lưu | 24 | 46 |
| Tam giác hạ lưu | 122.072 | 455.012 |
| Thành phần giấy toàn scene theo bộ đếm | 5.326 | 10.395 |
| Draw calls toàn cảnh dọc, gồm pass bóng | 3.462 | 3.522 |
| Tam giác render toàn cảnh dọc, gồm pass bóng | 2.906.400 | 3.572.280 |

5.079 tờ/panel cảnh quan mới được gộp thành mesh theo material và loại nền/thực vật để kiểm tra riêng nền; marker 60 chỗ vẫn dùng một InstancedMesh, mặc định tắt. Tổng draw calls tăng 60 ở cùng góc toàn cảnh dọc; tam giác geometry tăng 22,9%. Đây là chi phí tăng thực tế, không phải một bản tối ưu hay benchmark 60 người.

**Giới hạn còn lại:** ảnh dùng SwiftShader trên máy Cloud; chưa đo FPS trên điện thoại thật, chưa kiểm thử 60 nhân vật hoạt động đồng thời. Vẫn giữ hành lang bờ tương đối liên tục cho các chỗ câu; nước và các nét dòng chảy chưa thiết kế lại. Ánh sáng/vùng shadow cũ giữ nguyên nên chất lượng bóng xa chưa đồng đều như vùng cận. Đây là bản để duyệt chất lượng cảnh quan, chưa được coi là nghiệm thu nghệ thuật cuối cùng.

Source mới/chỉnh sửa: `downstream-landscape.js`, `valley-extension.js`, `scene.js`, `index.html`, `validate-extension.mjs`, `capture-downstream.cjs`, `validate-downstream-browser.cjs`, `compare-downstream.py`, `downstream-review.html`, README, bundle dist và kết quả trong `renders/downstream-landscape/`, `renders/valley-extension/validation.json`.
