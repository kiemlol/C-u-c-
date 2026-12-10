# Giai đoạn 3 — Bến trên thác và quản lý chỗ câu

## Thay đổi

Bến trên có **8 chỗ cố định**, 4 chỗ mỗi bờ; mặc định dành cho Top 8 đạt ngưỡng điểm hiện có. Sức chứa phòng vẫn là **60 người**. Cài đặt cho phép bật 1–8 chỗ. Hạng quyết định quyền lên thác, không quyết định số hiệu chỗ đứng.

Khu thượng lưu được dựng thêm về phía sau thác: khoảng 39 đơn vị dài, mặt sàn chính rộng 32,4 đơn vị; các hốc chờ nhỏ mở ra hai bên. Mặt nước rộng khoảng 10,3 đơn vị, thu hẹp ở miệng thác. Bốn hàng bục gỗ cách nhau 7,8 đơn vị để giữ khoảng hở cho nhân vật, áo choàng, lưỡi hái và cá lớn. Không thu nhỏ model. Vị trí thác, hạ nguồn và sức chứa phòng được giữ; cây/bụi bên hạ nguồn được dời ra khỏi hành lang đi bộ.

Ba tấm đất được in riêng, mặt nước liên tục mới, kết cấu đá gấp giấy, bục gỗ, lối đi, cầu nối phía sau, cầu thang có khe mở trong sàn, lan can, đèn lồng không dùng dynamic light, cây nhỏ và bồn hoa dùng cùng bảng màu/ánh sáng hiện tại. Dòng chảy và cá tự nhiên nhỏ được phân bố dọc toàn đoạn sông mới; splash/ripple dùng đúng độ cao mặt nước trên thác.

## Cơ chế chỗ và đường đi

- `SeatManager` quản lý `ownerId`, `reservedBy`, chỗ hiện tại/chỗ đích, khu vực đủ điều kiện và trạng thái di chuyển riêng biệt. Hạ nguồn cũng dùng ID ổn định, không dồn hay sắp lại khi cộng điểm.
- Đổi quyền lên/xuống được debounce 1,25 giây; bảng xếp hạng cập nhật ngay. Không hủy chu kỳ câu để chuyển bến. Khóa cá lớn thuộc gameplay được giữ tới hết chu kỳ như trước.
- Chỗ cũ chỉ được nhả sau khi nhân vật ra lối đi phía sau. Chỗ trên có thể được đặt trước khi chủ cũ chuẩn bị rời, nhưng người mới không vào chỗ khi chủ cũ còn đứng đó.
- Lối đi sau nhân vật → cầu thang cùng bờ → lối đi khu mới → chỗ đã đặt. Nếu cần đổi bờ, đi qua cầu phía sau, không xuyên mặt nước. Cao độ trên dốc dùng cùng công thức với mặt ván cầu thang; mặt đất có khe cầu thang thay vì bịt kín đường lên.
- Điều phối đoạn đường, quyền qua cầu thang và các hốc chờ tránh chặn nhau. Ưu tiên người chờ lâu; phần hành lang đã đi qua được nhả dần. Không tạo lại route mỗi frame. Khi đổi ý trên dốc, đi hết dốc và ra điểm an toàn trước khi đổi tuyến.
- Khi còn đứng tại chỗ hạ nguồn hợp lệ và đang chờ lối lên, người chơi vẫn có thể câu bằng xác suất hạ nguồn. Không bắt đầu lượt câu khi đã đi bộ hoặc đang ở điểm chờ không phải chỗ câu. Người mất quyền ở bến trên hoàn tất lượt hiện tại rồi chờ đi xuống, không bắt đầu thêm lượt trên thác.
- Xóa người, hủy route, thay số chỗ, reload và restart đều dọn hoặc dựng lại quyền giữ chỗ hợp lệ. Các điểm chờ là vị trí giao thông, không tăng số chỗ câu trên thác.

## Dữ liệu và camera

Lưu thêm `seatId`, `seatingConfigVersion` và `slotsCustomized`; giữ điểm, XP, cần, skin, bộ sưu tập và thống kê. Không xóa localStorage. Save cũ có số chỗ 1, 2, 4, 5, 6 được nhận diện là tùy chỉnh và giữ lại; giá trị mặc định cũ 3 được nâng lên 8. Nếu save đánh dấu rõ `slotsCustomized`, giá trị 3 cũng được giữ. Dữ liệu cũ không có dấu hiệu phân biệt việc chủ phòng cố ý chọn đúng 3 với mặc định 3; trường hợp đó được coi là mặc định cũ.

Cấu hình camera, shot profile, yaw/pitch/FOV, Spring, cadence, random wide visit, điều khiển tay và ưu tiên cá lớn/hiếm không đổi. Chỉ mở giới hạn tọa độ phía sau và cập nhật các điểm framing theo bờ/thác thực tế. Toàn cảnh vẫn là cửa sổ cục bộ; không bắt buộc ôm cả 8 người. Tại cầu nối, chỉ gửi chọn lọc sự kiện thăng hạng để tránh cả nhóm cùng chiếm hàng đợi camera.

Bảng xác suất, phần thưởng, trang bị và hoạt ảnh nhân vật/cá giữ nguyên. Fishing context kiểm tra chỗ và vị trí thực; chỉ khi đến chỗ trên thác mới có snapshot `UPPER_WATERFALL`.

## File chính

- `world-config.js`: kích thước, ID/tọa độ chỗ cố định, migration số chỗ, mặt đi bộ dùng chung.
- `seat-manager.js`: giữ/đặt trước chỗ, debounce, route, điều phối giao thông, hốc chờ, cleanup.
- `upper-river.js`: dựng mới địa hình, nước, bục, cầu thang, cầu phía sau, đèn/cây/hoa và kết cấu đỡ.
- `game.js`: revision khi quyền/roster/cấu hình thay đổi; lưu schema mới và ID chỗ.
- `scene.js`: nối quản lý chỗ vào actor, fishing context, bot, giao diện, thông báo và sự kiện camera chọn lọc.
- `river-life.js`, `fishing-rules.js`: mặt nước/cá tự nhiên thượng lưu, ẩn dây/phao lúc chờ ngoài chỗ, xác định vùng theo thực tế.
- `camera-shots.js`, `index.html`: giới hạn vùng mới, framing cục bộ, nội dung Top/số chỗ động.
- Các test mới: `seating.test.js`, `upper-space.test.js`, `seating-simulation.js`, `upper-dock-browser.cjs`, `upper-dock-video.cjs`, `upper-dock-performance.cjs`.

## Kiểm thử

### Logic, xác suất và vòng đời

`npm test` và `npm run build` đã chạy thành công. Bộ test gồm 800.000 lượt chọn cá ở các tổ hợp khu vực/cần, vòng đời thành công/thất bại, khóa cá lớn, XP/lưu trữ, rig Huyết Ảnh/lưỡi hái và toàn bộ regression camera cũ. Test mới kiểm tra 60 người, 0/2/8 người đủ điều kiện, giữ chỗ khi đổi hạng nội bộ, chờ hết chu kỳ cá lớn trước khi xuống, đổi ý trước/trong cầu thang, giảm số chỗ, xóa người, hủy tuyến, thay người khi số lượng phòng không đổi, và reload giữa lúc chuyển bến. Mặt đi bộ được kiểm tra trong từng fixed step của các ca di chuyển.

`upper-space.test.js` kiểm tra hình học Three.js thật của hai skin, bốn cần/lưỡi hái, 24 loài cá và cả tám vị trí. Khoảng cách hàng 7,8; phạm vi Z đo được của rig khoảng 1,413 và cá lớn khoảng 2,989. Các tư thế kéo/khoe không chạm nhân vật ở hàng cạnh hoặc bờ đối diện. Đây là kiểm tra hình học kèm ảnh thực tế, không thay thế việc đánh giá tất cả tư thế trên mọi thiết bị.

### Mô phỏng 60 người

Mỗi seed chạy **30 phút hoạt động + 10 phút ngừng tạo sự kiện để kiểm tra thoát hàng chờ**, fixed-step 30 Hz, 600 lần đổi điểm, đổi số chỗ 8 → 3 → 8 và scheduler câu cá hiện có. Không ép tăng tần suất câu.

| Seed | Lượt câu | Lần đến chỗ mới | Chờ chuyển bến lâu nhất | Khoảng cách di chuyển nhỏ nhất | Cá lớn đồng thời tối đa |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2137 | 2.026 | 49 | 135,13 giây | 2,626 | 1 |
| 42 | 2.026 | 54 | 85,90 giây | 2,873 | 1 |
| 999 | 2.026 | 52 | 157,93 giây | 2,626 | 1 |
| 2026 | 2.026 | 56 | 126,10 giây | 2,703 | 1 |

Cả bốn lượt đều không trùng chủ chỗ hoặc reservation, kết thúc với đủ 8 người trên thác, không còn người cần di chuyển, reservation, quyền cầu thang hay hốc chờ bị giữ. Chỉ có 144–163 lần phân bổ chỗ trong 72.000 fixed step, không phân bổ lại mỗi frame. Đổi hạng dồn dập có thể tạo hàng chờ dài; hệ thống ưu tiên an toàn và giữ lượt câu hiện tại thay vì dịch chuyển tức thời.

### Hiệu năng và giới hạn

So sánh cùng 60 người/60 chu kỳ cá nhỏ, cùng camera hạ nguồn, Chromium headless/SwiftShader trong Cloud, bản cũ 6 chỗ trên và bản mới 8 chỗ: 4.180 → 4.220 mesh, 1.353 → 1.316 geometry riêng, 3.303 → 3.192 material riêng. Khoảng 68,8% mesh mới dùng chung geometry. Không thêm dynamic light. Mẫu render 6–7 giây cho 0,94 → 1,08 FPS trên software renderer; số frame quá ít để kết luận mức tăng FPS. Đây **không phải benchmark điện thoại** và chưa xác nhận FPS thiết bị livestream thật.

Thời gian build scene lạnh trong cùng lượt đo là 7,57 → 27,62 giây; có thêm công việc in địa hình và số đo có độ biến động theo CPU/khởi tạo WebGL. Không tuyên bố thời gian khởi tạo đã tương đương bản cũ. Production build Vite hoàn tất; vẫn có cảnh báo bundle lớn hơn 500 kB như kiến trúc game hiện tại.

### Trình duyệt và hình ảnh

**23 file browser test đều đạt** trong đợt regression và các lượt chạy lại có chọn lọc; kết quả ban đầu và chạy lại được giữ riêng trong [stage3-browser-regression.json](reports/stage3-browser-regression.json). Lệnh lượt cuối `BROWSER_TESTS=puppet-2d-formats.cjs,browser.cjs,characters-browser.cjs,river-browser.cjs,room-browser.cjs,big-fish-tug-browser.cjs,upper-dock-browser.cjs BROWSER_RESULTS_DIR=frames/stage3/browser-final npm run test:browser` trả exit 0. Lượt toàn bộ ban đầu có 5 lỗi, không được ghi thành thành công: lỗi cache hàng chờ người mới/độ dài đường vào đã sửa trong sản phẩm; fixture chủ ý giữ 3 chỗ được đánh dấu tùy chỉnh để không bị migration lên 8; assertion dọn rig được cập nhật để kiểm tra rig/actor/state thực sự bị xóa. Các assertion đi bộ, nhận điểm, khóa, biểu cảm và camera được giữ. Navigation chờ DOM/ready với timeout phù hợp software renderer; không bỏ các kiểm tra gameplay.

Browser đã chạy ở 1080×1920, 390×844 và desktop 1440×900; kiểm tra HUD/Cinema, 60 người và tám chỗ trên, cả hai bờ, big-fish framing tại từng chỗ, khoảng nối đầu cần/dây dưới 0,00001, không mất chủ thể hoặc bị che ở thời điểm khoe cá. Các bài camera, cá hiếm, bốn cần, hụt/đứt dây, nâng cấp, RNG và Manual cũ đều đạt. Lượt cuối còn kiểm tra thay người khi phòng đủ 60, đổi số chỗ xuống 3, reload giữ cấu hình chủ ý, restart và không có page error.

Video kiểm tra dài 8 giây đã ghi ở 540×960/8 FPS, gồm ba đoạn fixed-step: bến 8 người, Huyết Ảnh khoe/thả lại cá lớn và đi xuống cầu thang; đã xem lại các khung hình và contact sheet. Ảnh chính được chụp từ production build ở Cinema 1080×1920, đã xem trực tiếp ảnh toàn cảnh và Huyết Ảnh khoe cá tại hàng sau. Cầu thang có mặt ván dốc liên tục với đường in bậc; chân theo đúng mặt ván, không nhảy độ cao.

### Bằng chứng và chạy lại

- [Ảnh bến đủ 8 người — 1080×1920](reports/stage3-upper-overview.jpg).
- [Huyết Ảnh, Liêm Huyết Nguyệt và cá lớn](reports/stage3-upper-catch-7.jpg); [bờ trái](reports/stage3-upper-catch-0.jpg).
- [Chân nhân vật trên cầu thang](reports/stage3-stair-descent.jpg); [contact sheet đã xem](reports/stage3-video-contact.jpg); [video MP4](reports/stage3-upper-dock.mp4).
- [Kết quả tám vị trí](reports/stage3-upper-browser.json), [logs browser](reports/stage3-browser-logs), [unit tests](reports/stage3-unit-tests.txt), [build](reports/stage3-build.txt), [so sánh hiệu năng](reports/stage3-performance.json).
- Mô phỏng: [2137](reports/stage3-simulation.json), [42](reports/stage3-simulation-42.json), [999](reports/stage3-simulation-999.json), [2026](reports/stage3-simulation-2026.json).

Đã chạy `npm ci` theo lockfile, rồi chạy lại `npm test` và `npm run build` bằng Vite 7.3.8/Three 0.187.0. `npm run test:browser` mặc định chạy toàn bộ 23 file; cần phục vụ `dist` tại cổng 3002 và Chromium tại `/usr/bin/chromium`. `npm run test:seating-long` chạy mô phỏng; đặt `SEATING_SIM_SEED` để chọn seed. Video và performance có script riêng trong `tests/`, performance cần bản baseline phục vụ ở cổng 3004.

Giới hạn còn lại: chưa đo FPS trên điện thoại/GPU thật; hàng chờ chuyển bến có thể dài khi cố ý đổi hạng liên tục; thời gian dựng scene lạnh cần theo dõi thêm. Migration không thể suy ra ý định chọn đúng 3 chỗ từ save cũ không có dấu tùy chỉnh. Không có lỗi reservation/route/khóa cá lớn bị kẹt trong các lượt kiểm tra đã chạy.
