# Stage 0.1 — Cliff Face Correction

2026-12-11 · nhánh `codex/map-redesign-v2-stage-0`.

Bản trước dùng để so sánh: `b25172ab83ee2110fc1c3524a7e1b13ecbb90460`, chụp lại từ bản sao nguyên vẹn của commit. Nền cảnh ngoài vách vẫn là Stage 0 `3aa71ac29c0958b9e732eef14c98e4a8e435f62e`.

## Vấn đề và sửa đổi

Bản trước dùng khung bao cao tới y=15.125 cho các khối đá mới, trong khi mặt hồ ở y=9.07. Những đỉnh và nắp đá quá cao làm rối mép hồ; việc khớp AABB không chứng minh được vách đang nâng đỡ hồ. Không giữ thuật toán căn khung bao này.

Thay riêng thân hàm `cliff()`:

- Sáu khối chính, ba khối mỗi vai thác. Mỗi khối ghép từ ba mặt giấy có nếp gấp không đều, hai mặt trả bên và một mặt đỉnh. Bề rộng, cao độ, độ nghiêng và đường cắt khác nhau; mặt dựng là thành phần chủ đạo.
- Đỉnh vách mới cao nhất đo được y=8.504, thấp hơn mặt hồ y=9.07 và mép bờ trên cùng. Chân vách khoảng y=1.013. Giữ nguyên toàn bộ hồ và đường đi thác; không hạ hồ hoặc nâng nền dưới.
- Chân mặt đá nhô nhẹ về phía trước so với đỉnh; không dùng các dải contour chạy ngang hoặc tấm giấy nghiêng thoải nối hồ xuống đất.
- Mặt trả và mặt đỉnh đi vào dưới các lớp bờ hồ hiện có, về cao độ y=6.55 ở phía sau. Các mặt này tạo chiều sâu của khối nâng đỡ thay vì để vách như một hàng rào tách rời trước hồ.
- Hai hốc cắt thật qua mặt giấy với nền lùi 0.70 đơn vị và các mặt giấy thành hốc. Các phiến phụ có đường cắt chéo, chồng lên khối chính; bốn gờ nhỏ, mỗi gờ hai lớp giấy, không nối thành các băng địa tầng ngang dài.
- Toàn bộ vách mới chừa hành lang giữa x≈−3.038 và x≈3.038. Thác cũ nằm trong khoảng mở này; không đặt đá chắn khoảng rơi.

Giữ Papercraft 0.7.0, chất giấy và năm màu vách xanh xám cũ. Không đổi camera, ánh sáng, sông, núi, địa hình, cây hay hình học nước.

Đã quan sát các vòng thử và sửa trực tiếp ba vấn đề: mặt vách lùi sau các đồi nên bị che; đỉnh đá nhìn từ trên xuống quá rộng; mặt trả chưa nối vào dưới bờ hồ. Các ảnh thử không được dùng thay cho bộ render cuối.

## Render để duyệt

Các ảnh là screenshot thật từ prototype Three.js trong Chromium, DPR=1, cùng camera và ánh sáng cho hai bản. Ảnh trước là b25172a; ảnh sau là lần sửa này. Các camera `overview`, `falls`, `craft`, `game` giữ nguyên. Hai góc bổ sung `oblique` và `wide` dùng đúng thông số trong lần render trước; chỉ thêm trong script chụp, không đổi source camera.

| Góc | Trước | Sau |
| --- | --- | --- |
| Dọc 1080×1920 | [Ảnh](renders/cliff-face-correction/before/overview-1080x1920.png) | [Ảnh](renders/cliff-face-correction/after/overview-1080x1920.png) |
| Ngang 1920×1080, overview gốc | [Ảnh](renders/cliff-face-correction/before/overview-1920x1080.png) | [Ảnh](renders/cliff-face-correction/after/overview-1920x1080.png) |
| Ngang 1920×1080, góc lùi toàn cảnh | [Ảnh](renders/cliff-face-correction/before/wide-1920x1080.png) | [Ảnh](renders/cliff-face-correction/after/wide-1920x1080.png) |
| Hồ + vách + thác 1080×1920 | [Ảnh](renders/cliff-face-correction/before/falls-1080x1920.png) | [Ảnh](renders/cliff-face-correction/after/falls-1080x1920.png) |
| Nghiêng, cao độ hồ 1080×1920 | [Ảnh](renders/cliff-face-correction/before/oblique-1080x1920.png) | [Ảnh](renders/cliff-face-correction/after/oblique-1080x1920.png) |
| Cận giấy 1080×1920 | [Ảnh](renders/cliff-face-correction/before/craft-1080x1920.png) | [Ảnh](renders/cliff-face-correction/after/craft-1080x1920.png) |
| Camera gameplay của prototype 1080×1920 | [Ảnh](renders/cliff-face-correction/before/game-1080x1920.png) | [Ảnh](renders/cliff-face-correction/after/game-1080x1920.png) |

[Bảng so sánh trực tiếp](renders/cliff-face-correction/comparison-board.png) · [Trang so sánh](cliff-face-comparison.html) · [Stage 0 gốc để tham khảo](renders/targeted-cliff/before/overview-1080x1920.png).

## Validation và bảo tồn phạm vi

- `CAPTURE_SET=cliff-face-correction node validate-cliff-scope.cjs`: PASS. Mã ngoài `cliff()` trùng từng byte với Stage 0. Sáu file vendor khớp hash Stage 0. Toàn bộ 861 mesh ngoài vách trùng hash thuộc tính hình học, index, nhóm vật liệu, vật liệu/màu, ma trận thế giới và cờ bóng với b25172a. Camera giống nhau; không có page/console error hoặc giá trị position/normal không hữu hạn.
- Hình học vách: 0 index không hợp lệ, 0 tam giác suy biến ở ngưỡng bình phương tích có hướng <1e−14. Đây không phải phép kiểm tra tự giao đầy đủ của mọi cặp mặt giấy.
- `CAPTURE_SET=cliff-face-correction python compare-cliff-renders.py`: PASS. Ẩn vách và bóng của vách trong cả hai bản: ảnh overview và falls đều khác biệt **0/2.073.600 pixel**. Kiểm tra độ phân giải, vách cao hơn 6.5 đơn vị, đỉnh dưới y=8.65 và khe thác rộng hơn 6 đơn vị đều đạt.
- `npm run build`: PASS. Vite vẫn cảnh báo bundle trên 500 kB; không sửa build hay tối ưu hệ thống ngoài phạm vi.
- Kiểm tra cú pháp các file JS/CJS và whitespace source: PASS.

Dữ liệu: [scope-validation.json](renders/cliff-face-correction/scope-validation.json), [render-comparison.json](renders/cliff-face-correction/render-comparison.json), [trước](renders/cliff-face-correction/before/validation.json), [sau](renders/cliff-face-correction/after/validation.json), [build log](renders/cliff-face-correction/build.log).

## Chi phí render thực đo

Cùng viewport 1080×1920, camera overview, trình duyệt và cấu hình bóng. Calls/triangles lấy từ `renderer.info.render`, bao gồm các lượt render do bộ đếm ghi nhận; không phải số tam giác hình học duy nhất.

| Chỉ số | Trước b25172a | Sau | Chênh lệch |
| --- | ---: | ---: | ---: |
| Bộ đếm thành phần giấy | 4.519 | 4.515 | −4 |
| Mesh toàn cảnh | 927 | 923 | −4 |
| Geometry toàn cảnh | 927 | 923 | −4 |
| Material đang dùng | 262 | 260 | −2 |
| Draw calls | 3.420 | 3.404 | −16 (−0,47%) |
| Triangles theo renderer | 2.304.360 | 2.274.168 | −30.192 (−1,31%) |
| Mesh riêng vách | 66 | 62 | −4 |

Không đo FPS/frame time đại diện thiết bị thật trong lần render tĩnh headless này. Không suy ra FPS từ số đếm, không benchmark game 60 người chơi. Không gộp hoặc tối ưu lại các thành phần khác.

## Đánh giá trực quan và giới hạn

Trong ảnh cuối, mặt đá cao chiếm ưu thế thay cho các đỉnh nhọn nhô trên hồ; mép hồ sáng hiện rõ phía trên vách; thác cũ có khoảng rơi liên tục xuống vùng thấp. Góc nghiêng thể hiện cả mặt trước và phần trả dưới bờ hồ. Các lớp đồi ngoài hai vai vách vẫn là hình học Stage 0.

Tạo hình đá còn cách điệu, các khối lớn và hốc cắt vẫn có nét hình học khá rõ khi nhìn gần. Chưa tự coi đây là chất lượng nghệ thuật đã được người dùng duyệt. Chưa kiểm chứng trên điện thoại thật, TikTok LIVE, mọi góc camera tự do hoặc toàn bộ tự giao giữa các mảnh giấy. Các phép kiểm tra bảo tồn/build không thay thế việc duyệt ảnh.

File thay đổi: `scene.js`; ba script capture/validation hiện có (thêm lựa chọn bộ ảnh và kiểm tra hình học); `cliff-face-comparison.html`; báo cáo này; `renders/cliff-face-correction/`; bundle build trong `dist/`. Các ảnh, báo cáo và commit trước được giữ nguyên. Không sửa source game chính hoặc tích hợp prototype vào game.

Tái lập: phục vụ bản sao b25172a ở cổng 3004 và source hiện tại ở cổng 3006, rồi chạy `PHASE=before CAPTURE_SET=cliff-face-correction node capture-cliffs.cjs` và `PHASE=after CAPTURE_SET=cliff-face-correction node capture-cliffs.cjs`. Chạy hai lệnh validation bên trên. Bảng PNG là screenshot toàn trang `cliff-face-comparison.html` ở viewport rộng 1800 px sau khi ảnh trước/sau đã đầy đủ.
