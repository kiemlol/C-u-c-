# Nước giấy Papercraft

Chỉ sửa VFX nước: `paper-water.js`, phần vẽ nước trong `river-life.js`, `scene.js` và `upper-river.js`. Không sửa bố trí/hình dạng sông, tọa độ thác, địa hình, cây, chỗ câu, camera hoặc gameplay.

## Hình ảnh và chuyển động

- 72 dải giấy hạ lưu và 14 dải thượng lưu; ba lớp xanh ngọc/xanh lam nhạt/trắng ngà, mép cắt tối và độ dày nhẹ. Mỗi điểm bám theo đúng đường cong sông hiện có. Dài/rộng/tốc độ khác nhau; uốn, nhấp nhô và co giãn nhẹ bằng hàm thời gian liên tục.
- Bảy dải thác ba lớp nối mặt nước trên, miệng uốn, thân thác và chân thác. Dải được biến dạng tại chỗ bằng nếp gợn chạy xuống; các mảnh giấy sáng trượt dọc bề mặt, không phải tấm bìa rơi nguyên khối. Mép ngang giữ trong khoảng x cũ `[-2,9; 2,58]`, miệng vẫn tại z `-15,3`, cao độ mặt trên `6,3`.
- Bọt giấy nhiều lớp ở chân thác nhấp nhô và tuần hoàn nở/thu mềm. Gợn dùng ba cung giấy bất quy tắc chồng lớp; giọt giấy văng theo quỹ đạo rồi rơi/thu nhỏ, kích thước theo strength hiện có.
- Bỏ các vạch trượt cũ và giảm các nét trắng in nền thành mảng nước cong, ít tương phản. Giữ nguyên số lần tiêu thụ RNG vẽ nền để không làm lệch các hạt cỏ/đất ngoài nước.
- Giữ thứ tự tạo 16 backing nước cũ nhưng ẩn phần nhìn để không làm lệch seed vật liệu/hinge của cây đã khôi phục. Phần nhìn mới dùng bộ VFX riêng; không sửa runtime Papercraft.

## Kỹ thuật

Sáu mesh render cho toàn hệ thống, chung một material giấy Lambert matte, opaque; dùng texture sợi giấy có sẵn. Ribbon dùng buffer đỉnh/normal cấp phát một lần; foam và giọt dùng InstancedMesh. Pool 33 hiệu ứng được tạo sẵn và tái dùng. Không thêm đèn, phản chiếu, nước trong suốt, fluid simulation, mesh mới/hủy mesh mỗi frame hoặc RNG trong update.

Chuyển động tính theo thời gian tuyệt đối. Ở điểm wrap, diện tích dải giảm về 0 trước khi quay lại đầu, tránh tấm giấy nhảy nguyên kích thước. Các pha foam cũng có đầu/cuối trơn.

## Kiểm tra

- Unit đã đối chiếu buffer ở 30/60/120 FPS, geometry/normals hữu hạn, biên mặt nước/thác, nối miệng/chân thác, wrap, pool và identity geometry/material.
- Fixture lấy từ `dc19b60` trước sửa VFX: khớp nguyên 81/78/80 mốc kích hoạt và tọa độ nước bắn cho SUCCESS/MISSED/LINE_BREAK, cùng dữ liệu điểm, XP, RNG và khóa cá lớn. Không đổi điều kiện/thời điểm gọi ripple trong hoạt ảnh câu cá.
- `npm test`: đạt toàn bộ suite, gồm kiểm thử nước mới và các regression gameplay/camera/trang bị/xếp chỗ hiện có. `npm run build`: đạt; Vite vẫn cảnh báo bundle chính trên 500 kB, không thay đổi cấu trúc bundle ngoài phạm vi nước.
- Browser Chromium/Playwright: đạt `paper-water-browser.cjs`, `river-browser.cjs`, `fishing-v2-extra-browser.cjs`, `garden-feedback-browser.cjs`. Chỉ chạy bốn bài liên quan này, không tuyên bố đã chạy toàn bộ 25 browser scripts. Lần đầu bài nước mới thất bại vì so sánh tuyệt đối số thực giữa Node và browser; sửa riêng phép so sánh tọa độ của bài mới thành sai số `1e-10`, sau đó chạy lại đạt. Không sửa hoặc nới lỏng test cũ.
- Kiểm tra Cinema 1080×1920 và 390×844, 60 người/8 người trên thác; 445 vật trang trí cũ khớp vị trí/kích thước/scale. Khi lấy mẫu chuyển động nước, vị trí nhân vật, seed gameplay và camera đang khóa không đổi. Geometry thác thực sự biến dạng qua thời gian; không có page error.
- Đã trực tiếp xem ảnh thác, sông trên, sông dưới, gợn/splash và bản điện thoại; xem chuỗi khung hình video 8 giây (64 khung, 8 FPS, 540×960) gồm thác → sông trên → cá giằng co. Video có các góc Manual riêng phục vụ QA, không sửa profile hay cadence camera sản phẩm. Sau lần xem đầu, giảm độ trắng, làm đầu dải thuôn và đưa điểm bắt đầu uốn đúng miệng thác để không lộ khe nối.

## Minh chứng

- [Thác nước](reports/paper-water-waterfall-1080.jpg), [sông trên thác](reports/paper-water-upper-flow-1080.jpg), [hạ lưu](reports/paper-water-lower-flow-1080.jpg), [gợn/splash](reports/paper-water-fishing-splash-1080.jpg), [điện thoại](reports/paper-water-waterfall-390.jpg).
- [Video](reports/paper-water.mp4), [các khung video](reports/paper-water-video-contact.jpg), [kết quả browser gọn](reports/paper-water-browser.json).
- Log: [npm test](reports/paper-water-npm-test.log), [build](reports/paper-water-build.log), [unit nước](reports/paper-water-unit.log).

## Thông số và giới hạn

`PAPER_WATER` trong `paper-water.js` quản lý mật độ dải và pool; các hàm `riverAt`, `fallingAt`, `foamAt`, `rippleAt` quản lý tốc độ, biên độ, độ dày, palette và hình học. Các tọa độ nối thác tham chiếu đúng footprint cũ, không phải tùy chọn di chuyển thác.

Chưa đo FPS trên điện thoại thật. Video QA 8 FPS dùng để kiểm tra hình dạng và diễn biến, không phải benchmark FPS runtime. Bộ VFX không mô phỏng tương tác vật lý giữa các mảnh giấy hoặc chất lỏng; đây là chuyển động hình học nhẹ có chủ đích. Giữ 16 backing ẩn để bảo toàn seed/thứ tự dựng scenery; không tối ưu runtime hoặc hệ thống khác trong thay đổi này.
