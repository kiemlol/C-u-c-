# Sông Mơ — nhân vật đứng 2D và bộ khớp cá giấy

## Thiết kế theo ảnh tham khảo

Ảnh cung cấp dáng chibi đầu lớn, thân nhỏ, đứng sát bờ, hai tay cầm cần chéo, khuôn mặt dễ đọc. Thiết kế mới dùng sáu kiểu tóc/trang phục nguyên bản của bến Sông Mơ, không chép nhân vật từ ảnh. Chất liệu giữ giấy matte, mép cắt nâu, lớp màu in, cổ áo/nẹp/túi/thắt lưng và các đường ghép giấy.

Đây là bộ rối giấy 2D trong môi trường Three.js hiện có. Không đổi engine, map, kích thước phòng 60 người, camera, bảng xác suất, điểm/XP, cần đã mở khóa, xếp hạng hay quà tặng.

## Nhân vật

- Xóa model ghế và tư thế chân ngồi. Đứng trên bờ trong idle, bite, fight, hoist, display, recast và các phase thất bại.
- Sáu biến thể: áo gile xanh sông, áo vàng đất, áo khoác san hô, áo chéo xanh chàm, áo kem/xanh trúc, áo choàng tím; tóc ngắn, tóc nhọn, tóc bob/đuôi tóc, băng đô và tóc sáng.
- Khớp độc lập: thân trên, đầu, vai, khuỷu tay, bàn tay, hông và gối. Đi bộ vung chân/gập gối và mang cần; giằng co nghiêng thân, căng tay; kéo cá nâng cần; khoe cá cười; hụt/đứt dây bất ngờ rồi tiếc nuối.
- Bù yaw ở lớp hình giấy để mặt không bị nhìn thành cạnh mỏng. Lật dáng 2D theo bờ/hướng đi; vị trí và tuyến đi gameplay không đổi.
- Hai tay dùng IK 2 đoạn, bám hai điểm trên cán cần. Không dựng lại toàn bộ nhân vật khi đổi cần.
- Template geometry/material dùng chung theo 6 biến thể; trạng thái khớp riêng từng nhân vật. Các tham chiếu khớp được lưu lại, không tìm lại toàn bộ cây mesh mỗi frame.

## Cần câu 2D

Bốn cần hiện có chuyển sang mặt phẳng hình giấy của nhân vật, bỏ độ nghiêng X cố định cũ. Giữ chiều dài, họa tiết, cấp và chỉ số. Cần Trúc uốn sheet riêng theo instance; cần nâng cấp dùng hai khớp uốn. Tất cả vẫn cung cấp `rodTip` thật. Dây câu và đoạn dây đứt bắt đầu từ đầu cần hiện tại, kể cả khi đang cong hoặc vừa đổi cần.

## Cá — đủ 24 loài

`fish-puppet.js` cung cấp cấu trúc có tên thay cho truy cập `children[0].children[3]`:

- `fish-head`: đầu, mắt, hàm trên và chi tiết mặt.
- `fish-jaw`: hàm dưới thật, cắt tách từ đường viền/hoa văn gốc; các tấm giáp mặt giao với hàm được tách tương ứng.
- `fish-body`, `fish-rear`: hai đoạn thân nối khớp cổ/lưng.
- `fish-tail`: cuống/đuôi; giữ đuôi quạt nhiều lớp của các loài quý hiếm.
- `fish-dorsal-*`, `fish-pectoral-*`, `fish-pelvic-*`: từng vây có pivot và nhịp riêng.
- `fish-mouth`: anchor miệng tại local zero, giữ điểm mắc mồi ổn định.

`fishPuppetFor(root)` trả về các khớp có tên. `animateFishPuppet(root, time, phase, seed)` điều khiển đuôi, lưng, thân, đầu, hàm và từng vây bằng thời gian mô phỏng. Hàm há/khép khi cá cắn/giằng co, tiếp tục thở khi khoe cá; thân và đuôi vẫy lệch pha, vây đập riêng. Chuyển động của cả con chỉ còn dùng cho hướng nhảy/quỹ đạo và độ lắc nhỏ, không thay thế hoạt ảnh các bộ phận.

Giữ silhouette, màu, giáp, sừng, răng và kích thước quy đổi của cá quý hiếm. Các đường nối chồng lớp có độ lệch Z nhỏ để tránh nhấp nháy do mặt giấy đồng phẳng. Miệng không rời mồi do các khớp chuyển động. Khi khoe, cá hướng ra lòng sông theo từng bờ để đuôi/vây lớn không phủ mặt người câu. Cá tự do nhảy trên sông cũng dùng bộ khớp mới.

Toàn bộ animation là hàm của time/phase/seed, không tiêu thụ RNG gameplay, không đổi outcome/cycle duration/phần thưởng và không ảnh hưởng Global Big Fish Lock.

## File triển khai

- `angler.js`: rối giấy đứng, 6 template, biểu cảm, đi bộ, IK, tư thế cần.
- `fish-puppet.js`: cắt tách hình giấy, dựng khớp có tên, animation.
- `fish-assets.js`, `rare-fish-assets.js`: áp dụng rig cho 24 loài, giữ cache template.
- `rare-fish.js`: đánh dấu mắt/miệng/răng trên để gắn đúng khớp, không đổi catalog loài.
- `rod-assets.js`: model cần trên mặt phẳng 2D.
- `river-life.js`: nối pose người/cần/cá, đầu cần thật, animation cá tự do, hướng cá theo bờ.
- `scene.js`, `world-config.js`: bỏ mô tả ngồi; giãn các hàng đứng trên mặt bến trên thác hiện có (4,8 units với tối đa 4 người; 3,8 với 5–6 người). Không mở rộng mặt bến hoặc số chỗ.
- Tests mới: `puppet-2d.test.js`, `puppet-2d-browser.cjs`, `puppet-2d-video.cjs`, `puppet-2d-formats.cjs`, `puppet-2d-studio.html`.
- Cập nhật test cũ sang named fish joints và hand anchors thật; giữ các assertion về độc lập clone, kích thước, điểm thưởng, hook attachment, camera, lưu trữ và phục hồi.

## Kiểm thử và minh chứng

Đã thực sự chạy:

- `npm test`: toàn bộ suite cũ và bài mới. Bài mới kiểm tra sáu template × hai bờ × bốn cần × các phase: hai tay bám grip, chân đứng, mặt nhìn rõ; 24 loài đủ head/jaw/body/rear/tail/fins, joint độc lập giữa các clone, không NaN, anchor miệng đứng yên, geometry chia sẻ và animation deterministic. Các bài xác suất/XP/outcome/camera/lock vẫn pass.
- `npm run build`: thành công. Cảnh báo bundle lớn hơn 500 KB vẫn còn.
- Browser Fishing V2: bốn cần trong tay ở 1080×1920; hụt, đứt dây, cá thoát/phục hồi, camera cá lớn, nâng cần tại award gate, UI trang bị, validation, save/reload và mobile. Không page errors.
- Browser rare fish: cả 12 loài quý hiếm chạy chu kỳ câu thật, hook đúng miệng, cá/phụ kiện nằm trong safe area khi khoe, khóa cá lớn loại người thứ hai, điểm cộng đúng lúc, sổ tay 24 loài và reload. Không page errors.
- Browser camera variety: 60 người, overview đổi vùng 10 lần, giữ range thực tế, Manual/Overview Lock giữ quyền, chuyển người 5 → 45 trực tiếp và về overview vùng người 17. Không chỉnh source camera để đạt bài kiểm tra.
- Browser mẫu mới: gallery sáu nhân vật/bốn cá, đi bộ, cả hai bờ, giằng co/khoe cá; kiểm tra thêm upper waterfall với đúng render 1080×1920 và mobile 390×844. Lượt cuối kiểm tra 3 người trên thác ở 1080×1920 và đủ 6 vị trí trên thác ở mobile sau khi giãn hàng; kích thước render thực tế đúng viewport, safe-area ngoài khung = 0. [Kết quả](reports/puppet-2d-formats.json).

### Video và kiểm tra hình ảnh

Capture deterministic đủ 9 giây, 72 frame ở 8 FPS, có bite/fight/hoist/display/recast/idle. Đây là tốc độ xuất video, không phải FPS benchmark của game. Sai lệch đầu cần–dây lớn nhất 2,27e−7 world units; bàn tay–grip lớn nhất 1,89e−15. Đuôi thay đổi khoảng −0,480 đến +0,480 rad; hàm từ −0,390 đến −0,030 rad. Nhân vật giữ stance standing toàn chu kỳ.

Đã trực tiếp xem gallery, hai bờ, upper waterfall, rare atlas, showcase và chuỗi khung hình video. Kiểm tra thấy mặt dễ đọc, không còn ghế/chân ngồi, tay nối cán, vây/đuôi/hàm đổi tư thế riêng và miệng giữ mồi. Cá chìm/thoát theo phase cũ.

### Giới hạn còn lại

- Không chạy benchmark FPS trên điện thoại thật. Có kiểm tra render phòng 60 người và chia sẻ template nhưng không tuyên bố FPS thiết bị.
- Giữ camera hiện có. Ở một vài frame đầu khi cá rất lớn mới nhảy lên, phần đuôi có thể sát/cắt mép trước khi adaptive framing ổn định; các ảnh khoe 12 loài đều qua kiểm tra safe area. Không chỉnh lại director/camera trong yêu cầu đồ họa này.
- `measure.py` trên cảnh sông trả 14 PASS / 6 WARN (độ tối/màu bóng, độ phẳng/chi tiết/contrast và khoảng trống). Cảnh sông rộng chiếm phần lớn ảnh; không tự thay map/ánh sáng để ép chỉ số pass. Đánh giá bằng mắt và ảnh chi tiết nhân vật đi cùng các chỉ số này.

### Minh chứng

- [Sáu nhân vật](reports/puppet-2d-character-details.jpg) · [Gallery đầy đủ](reports/puppet-2d-characters.jpg)
- [Đi bộ](reports/puppet-2d-walk.jpg) · [Bờ trái](reports/puppet-2d-left-bank.jpg) · [Bờ phải](reports/puppet-2d-right-bank.jpg)
- [Trên thác 1080×1920](reports/puppet-2d-upper-1080.jpg) · [Mobile](reports/puppet-2d-mobile.jpg)
- [Giằng co](reports/puppet-2d-fight.jpg) · [Khoe cá](reports/puppet-2d-showcase.jpg)
- [12 cá quý hiếm](reports/puppet-2d-rare-atlas.jpg) · [Bốn cần](reports/puppet-2d-four-rods.jpg)
- [Hụt](reports/puppet-2d-missed.jpg) · [Thoát](reports/puppet-2d-escape.jpg) · [Phục hồi](reports/puppet-2d-recovery.jpg)
- [Video](reports/puppet-2d-fishing.mp4) · [Chuỗi ảnh review](reports/puppet-2d-video-review.jpg) · [Số đo animation](reports/puppet-2d-video.json)
- [Unit tests](reports/puppet-2d-unit-tests.txt) · [Build](reports/puppet-2d-build.txt) · [Browser](reports/puppet-2d-browser.txt)
- [Browser gameplay/trang bị](reports/puppet-2d-fishing-browser.json) · [Browser cá hiếm](reports/puppet-2d-rare-browser.json) · [Camera 60 người](reports/puppet-2d-camera-browser.json)
- [Chỉ số material](reports/puppet-2d-material-metrics.txt)
