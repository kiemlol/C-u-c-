# Trả cảnh quan hai bờ về bản trước mở bến trên

Khôi phục công thức dựng cảnh từ `scene.js` tại commit `a659dba899bb5e4df94e992df707d92fb79ee14a`, trước khi mở rộng trên thác. Không tiếp tục điều chỉnh gần giống bằng hàng cây mới.

- Giữ nguyên vị trí rải, kích thước gốc và scale đồng đều của 445 chi tiết: 90 cây, các bụi/hoa/đá, 50 cụm lau sậy và 20 lá súng. Phần hạ lưu dùng đúng hàng cây offset 14/15,4/16,8; hoa offset 9 và đá offset 11 như source cũ.
- Bỏ bộ bố trí 72 cây theo hàng 6,4 đơn vị, giới hạn bề rộng tán và các quy tắc chừa đường trong cảnh quan. Những chỗ đi bộ không được dùng để đẩy cây ra xa nữa, theo yêu cầu mới.
- Tách RNG đồ họa cũ để việc thêm cảnh quan trên thác không làm lệch vị trí và hình dáng cây cũ. Không dùng RNG gameplay.
- Giữ bến trên 8 chỗ/nền đất, phòng 60 người, dữ liệu, câu cá, xác suất, trang bị và camera hiện tại; không chỉnh cadence 4–6 giây hoặc các shot khác.

`tests/fixtures/legacy-bank-manifest.json` được lấy từ source cũ, không lấy từ bộ dựng cảnh mới. `legacy-banks.test.js` đối chiếu toàn bộ tọa độ, kích thước silhouette và scale của 445 chi tiết với fixture này. Test cũ yêu cầu chừa khoảng trống cho đường được thay bằng kiểm tra khôi phục nguyên trạng, vì người dùng đã yêu cầu bỏ ràng buộc đó.

Đã chạy `npm test` và `npm run build` thành công. Hai browser test `garden-feedback-browser.cjs` và `framing-browser.cjs` đều đạt: 60 người/8 chỗ trên, 90 cây theo bố trí cũ, không có bục gỗ dưới chân, khung Cinema 1080×1920 và HUD/Cinema 390×844, hai bờ/cận cảnh, khách mới, Manual và Overview Lock; không có page error. Camera vẫn ghé 4 người khác nhau trong 24 giây toàn cảnh, không zoom. Không chạy lại toàn bộ browser suite trong lần sửa cảnh quan này.

Đã xem ảnh render thực tế sau khôi phục; hàng cây lớn nhỏ, tán đầy và các cụm hoa/đá sát bờ đã trở lại theo source cũ. Không đo FPS thiết bị thật trong lần này.

[Ảnh hai bờ 1080×1920](reports/legacy-banks-lower-bank-1080.jpg) · [Ảnh điện thoại](reports/legacy-banks-lower-cinema-390.jpg) · [Bến trên được giữ](reports/legacy-banks-upper-garden-1080.jpg).

[Unit tests](reports/legacy-banks-unit-tests.txt) · [Browser tests](reports/legacy-banks-browser-results.json) · [Tóm tắt browser](reports/legacy-banks-browser-summary.json) · [Build](reports/legacy-banks-build.txt).
