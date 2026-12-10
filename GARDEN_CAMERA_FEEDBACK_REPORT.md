# Cảnh quan sát bờ và nhịp ghé toàn cảnh

## Thay đổi

- Khôi phục hàng cây Papercraft sát hai bên sông: tâm hàng cây khoảng 17,6 đơn vị từ đường giữa, thay cho 25–30 đơn vị của bản mở bến trên. Hoa, cỏ bụi và đá thấp nằm cạnh nhóm người câu, dùng lại bảng màu và kiểu asset hiện có. Sáu biến thể mỗi nhóm dùng chung bản in/material; hai bờ có biến thể khác nhau.
- Bỏ cả 8 bục gỗ dưới chân nhân vật trên thác. Vị trí đứng, độ cao, ID chỗ và sức chứa 60/8 không đổi; nhân vật đứng trên nền đất giấy. Giữ cầu, đường đi và cầu thang.
- Thêm hai cây lớn phía sau bến trên, các cụm đá/bụi/hoa giữa vị trí câu và ở góc hốc chờ; in thêm mảng rêu, cỏ trên nền. Giữ tông màu, ánh sáng, nước và địa hình hiện tại.
- `OverviewRoam.intervalMin/Max`: **8–14 → 4–6 giây toàn cảnh**. Trong cùng quãng toàn cảnh, camera ghé vùng có người thường xuyên hơn, giữ góc rộng và khoảng cách vật lý. Không đổi `camera-director.js`, `camera-shots.js`, `camera-motion.js`, thời lượng tối thiểu toàn cảnh trước shot cá nhỏ, tần suất cá nhỏ, ưu tiên sự kiện hoặc Manual.
- Hàng cây được chừa khoảng hở theo lối đi. Điểm chờ hạ nguồn chuyển ra sau hàng cây tại offset 22; chỉ đường vào dự phòng từ phía ngoài rừng đi qua khe giữa hai hàng. Tốc độ/hoạt ảnh và các tuyến chuyển bến chính giữ nguyên. Không đổi điểm, XP, tỷ lệ cá, trang bị hay Global Big Fish Lock.

## File

`river-gardens.js`, `upper-river.js`, `scene.js`, `world-config.js`, `seat-manager.js`, `camera-overview-roam.js`; thêm test cảnh quan/cadence và cập nhật runner.

## Kiểm tra

- Unit scheduler cùng 120 giây, cùng seed: bản cũ 10 lượt ghé, bản mới 24 lượt. Kiểm tra không lặp liên tiếp, dừng trong Manual/Overview Lock, chờ lượt pan kết thúc, FPS độc lập và không sử dụng RNG gameplay. Các cadence shot khác giữ nguyên.
- Mô phỏng 30 phút với 60 người, 600 lần đổi điểm và 10 phút kiểm tra hàng chờ sau đó: 2.026 lượt câu, tối đa **1** chu kỳ cá lớn đồng thời; không còn route, reservation, quyền cầu thang hoặc điểm chờ bị kẹt. Khoảng cách di chuyển nhỏ nhất 2,626 đơn vị; chờ chuyển bến lâu nhất 109,23 giây trong stress đổi hạng liên tục.
- `npm test` và production build đã chạy thành công. Vẫn có cảnh báo bundle lớn hơn 500 kB.

- Bốn browser regression liên quan đều đạt: `garden-feedback-browser.cjs`, `upper-dock-browser.cjs`, `camera-variety-browser.cjs`, `framing-browser.cjs`. Chạy lại bài cảnh quan sau lần tăng kích thước hoa/đá cuối cùng cũng đạt. Đã kiểm tra Cinema 1080×1920, HUD/Cinema 390×844, cả tám lượt khoe cá lớn trên thác, giữ chỗ, đổi bến, cài đặt/reload/restart, chuỗi cá → cá, Manual/Overview Lock và khách mới.
- Trình duyệt ở chế độ AUTO, 60 người, không ép sự kiện: **4 lượt ghé 4 người khác nhau trong 24 giây toàn cảnh**. Góc rộng FOV 28 không đổi; sai số khoảng cách camera–look-at tối đa khoảng `1,42e-14`. Không có page error. 8 nhân vật trên thác và **0 bục gỗ câu cá**.
- Đã xem trực tiếp ảnh trên/dưới thác ở 1080×1920 và Cinema điện thoại sau chỉnh sửa cuối. Không chạy lại toàn bộ 24 file browser trong lần này; chạy toàn bộ unit tests và bốn browser regression phù hợp phạm vi thay đổi.

## Bằng chứng

- [Hai bờ sông — 1080×1920](reports/garden-feedback-lower-bank-1080.jpg).
- [Bến trên thác — không còn bục dưới chân](reports/garden-feedback-upper-garden-1080.jpg).
- [Cinema điện thoại](reports/garden-feedback-lower-cinema-390.jpg), [HUD điện thoại](reports/garden-feedback-lower-hud-390.jpg), [ghé vùng khác ở góc rộng](reports/garden-feedback-random-wide-1080.jpg).
- [Dữ liệu browser/camera](reports/garden-feedback-browser.json), [kết quả regression](reports/garden-feedback-regression.json), [log kiểm tra cuối](reports/garden-feedback-final-browser.txt).
- [Unit tests](reports/garden-feedback-unit-tests.txt), [build](reports/garden-feedback-build.txt), [mô phỏng 60 người](reports/garden-feedback-seating-simulation.json).

Không đo FPS điện thoại trong lần chỉnh này; không tuyên bố đã benchmark trên thiết bị thật. Bố trí cây dựa trên ảnh cũ, chừa khoảng hở cho hệ thống đường đi mới, không khôi phục nguyên từng tọa độ cây cũ vốn có thể chắn lối.
