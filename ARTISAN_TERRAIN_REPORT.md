# Artisan Layered Paper Terrain — giai đoạn 1

Chỉ nâng cấp hình ảnh mặt đất. Không thay đổi layout, cao độ gameplay, mặt đứng câu, navigation, camera, cây/hoa/đá, trang bị, xác suất hay nước.

## Cách dựng

`paper-terrain.js` tạo một lớp trang trí tĩnh độc lập trên nền hiện có. Phương pháp Layered Flats/Layered Cards kết hợp các tấm cắt có bề dày thật thành Extruded Layer Stack; khu thượng lưu giữ nguyên kết cấu Built Ground mở đang có. Không dùng khối địa hình đặc phủ texture.

- Năm stock giấy: nâu kraft `#b2a184`, đất sáng `#d3c9ab`, rêu `#79977c`, cỏ ô liu `#9db58d`, cỏ non `#b7c9a0`.
- Hai bờ là các contour liền mạch đi theo đường cong sông, mỗi lớp có đường cắt, độ rộng và pha uốn riêng. Những dải cỏ rộng uốn lượn và gờ giấy thấp nối vào nền; không dùng các ô địa hình hình học xếp đều.
- Các gò nhỏ có mép cắt bất đối xứng, bề dày từng tấm khoảng 0,016–0,028 world unit; phần nổi trang trí tối đa dưới 0,27 unit. Bóng tiếp xúc dùng ánh sáng hiện tại, không thêm đèn hay sửa lighting.
- Chi tiết bề mặt gồm mảng rêu, lá hạt và chùm cỏ cắt nổi mảnh; vân sợi có sẵn được làm dịu trên texture riêng của terrain, không thay texture giấy dùng bởi nước hay nhân vật.
- Sáu mesh được gộp theo lớp, cùng một material matte Lambert; đỉnh trùng được dùng chung qua indexed geometry. Bản cuối có 220.186 đỉnh và 454 tấm/contour lớn trong manifest, ngoài các họa tiết nhỏ. Tất cả tạo một lần, không có update/frame hook, RNG gameplay, physics hay mesh tạo/hủy theo frame.

Ở những vị trí đứng và tuyến đi hiện có, relief hạ sát nền. Mặt đất trang trí không đăng ký surface mới hoặc đổi độ cao của SeatManager/WalkField. Cầu thang và mặt nước được chừa đúng footprint cũ. Sửa riêng nét in đất/lối đi trên panel thượng lưu để lớp in cũ không lộ thành các vạch chữ nhật dưới lớp mới; các lệnh vẽ nước và hình học panel giữ nguyên.

## Kiểm tra và tinh chỉnh

Các lượt render đầu cho thấy vân sợi quá rõ, một số tam giác mặt thượng lưu bị kéo dài và lớp sát nền trùng cao độ. Đã làm dịu sợi giấy, chia lưới vùng biến thiên cao độ, tách cao độ từng lớp và chuyển các gò oval thành gờ giấy cong. Các dải đồng cỏ rộng bổ sung sự liên kết giữa vùng đất, tránh chỉ đổi màu nền và rải vài miếng nhỏ.

- Unit địa hình dùng raycast kiểm tra bề mặt tại toàn bộ 68 seat được định nghĩa (phòng vẫn chỉ 60 người), hai tuyến đi ở cả hai tầng, khoảng trống cầu thang, biên nước và độ nổi thực tế. Tất cả đạt; không sửa test cũ.
- `npm test`: đạt toàn bộ suite, gồm terrain mới, nước, 239 mốc splash SUCCESS/MISSED/LINE_BREAK theo fixture, gameplay, XP/trang bị, seating và camera.
- `npm run build`: đạt. Cảnh báo Vite về bundle chính trên 500 kB vẫn còn; không thay kiến trúc bundle ngoài phạm vi mặt đất.
- Browser regression được chạy bằng Chromium/Playwright: `paper-terrain-browser.cjs`, `paper-water-browser.cjs`, `river-browser.cjs` đều đạt. Không tuyên bố đã chạy toàn bộ 26 browser scripts. Bài terrain được render/kiểm tra lại sau lần chỉnh bố cục màu cuối.
- Kiểm tra 1080×1920 Cinema với 60 người/8 người trên thác; kiểm thử nước có thêm 390×844; kiểm thử câu cá desktop 1440×900. Đối chiếu 445 props cũ giữ nguyên tọa độ/scale và kích thước có metadata (lá súng chỉ lưu tọa độ/scale). Snapshot bật/tắt terrain giữ nguyên camera, vị trí nhân vật, seed gameplay và buffer nước. Không có page error.
- Đối chiếu 16 file nước/camera/gameplay/navigation/cây/cá với commit trước: byte-identical. Thay đổi production ngoài module mới chỉ là hai dòng nối module vào `scene.js` và phần in đất của panel `upper-river.js`.

## Ảnh và dữ liệu

- [Cận cảnh mép giấy](reports/artisan-terrain-detail.jpg)
- [Hạ lưu cận](reports/artisan-terrain-lower-close.jpg) · [Hạ lưu toàn cảnh](reports/artisan-terrain-lower-wide.jpg)
- [Thượng lưu cận](reports/artisan-terrain-upper-close.jpg) · [Thượng lưu toàn cảnh](reports/artisan-terrain-upper-wide.jpg)
- [So sánh cùng góc trước/sau](reports/artisan-terrain-before-after.jpg)
- [Browser results](reports/artisan-terrain-browser-results.json) · [Scope hashes](reports/artisan-terrain-scope.json)
- [Unit terrain](reports/artisan-terrain-unit.log) · [npm test](reports/artisan-terrain-npm-test.log) · [build](reports/artisan-terrain-build.log)

## Giới hạn

Chưa đo FPS trên điện thoại thật. Những góc Manual riêng trong ảnh chỉ phục vụ QA; không thay profile, khoảng cách, góc hoặc tần suất camera sản phẩm. Địa hình là các lớp giấy trang trí tĩnh; không tạo thêm đường đi, vật cản hay hệ thống physics mới.
