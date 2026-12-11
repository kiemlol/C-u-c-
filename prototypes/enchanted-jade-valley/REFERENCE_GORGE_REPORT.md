# Sông Mơ — Sông, thác và vách đá theo ảnh tham khảo

2026-12-11 · nhánh `codex/map-redesign-v2-stage-0` · nền trước sửa `a4bc7ab69ba1a82e480f518cc11526b35a843541`.

## Phạm vi và cách đọc ảnh

Ảnh mới của người dùng là tham chiếu cho khối đá xám nâu/xám lam, hệ vách lớn lệch cao độ, bậc đá nhô, đá vụn chân vách, mặt nước xanh và dòng tràn liên tục. Các đặc điểm này được chuyển thành các mặt giấy cắt, gấp và ghép trong không gian 3D của prototype. Không dùng ảnh tham khảo làm background, texture phong cảnh hoặc ảnh AI; không sao chép công trình, cây lớn hay toàn cảnh nền trong ảnh.

Yêu cầu mới cho phép thay màu đá và tạo hình nước, mở rộng khỏi lần sửa chỉ cliff face trước đó. Chỉ sửa ba vùng trong `scene.js`: nước sông; vật liệu giấy bờ hồ/mặt hồ và các gợn nước; cụm vách, hai chồng contour vai thác cũ và thác/bọt nước. Núi xa, các đồi ngoài cụm vách, bờ sông lớn, cây/hoa, ánh sáng, camera và game chính được giữ nguyên.

## Tạo hình đã thay đổi

- **Vách đá:** 10 khối chính bố trí có chủ đích, không đối xứng hai bờ. Các khối trên cao và các khối bậc thấp phía trước có kích thước, độ nghiêng, đường biên và cao độ khác nhau. Mặt chính được chia thành ba phiến giấy có đường ghép gãy chéo lệch cao độ; các mặt có normal riêng để thấy nếp gấp, thay cho một mặt trụ trơn kéo suốt chiều cao.
- **Khối tích và khe đá:** mỗi khối có mặt trước, mặt bên và hai lớp giấy đậy đỉnh theo đường cắt sứt. Các khối chồng lấn tạo khe khuất và bóng thật. Không dùng mô hình cầu/icosahedron hay texture vẽ toàn bộ cấu trúc đá.
- **Chân vách:** 12 tảng/phiến nhỏ với kích thước và cao độ khác nhau, gồm vài tảng neo lớn cùng các mảnh nhỏ ở vùng nhận nước và ven sông. Đá nằm trong nước có những đoạn bọt men quanh chân.
- **Màu đá:** dùng `#8d8980`, `#a49b8c`, `#b3a38c`, `#777b80`, `#666d78`, `#96938c`. Mặt sáng thiên xám nâu, mặt khuất thiên xám lam; không đổi ánh sáng toàn cảnh để giả đổi màu. Lớp bờ hồ giấy được chuyển sang màu đá/đất tương ứng để liền mạch với vách.
- **Thực vật cục bộ trên đá:** các mảng cỏ cắt nhỏ và vài dải rêu ngắn ở mép đá. Không thiết kế lại cây tùng hoặc hoa đào, không dùng cây che khuyết điểm mặt đá.
- **Nước:** một mặt giấy xanh cong liên tục từ trên hồ, qua mép tràn và mặt thác, tới vùng nhận nước. Các dải bọt trắng có độ rộng, điểm bắt đầu/kết thúc, nhánh và hướng lệch khác nhau; lớp bọt mép thác cuộn theo mặt nước. Bỏ các vòng bọt cứng và các dải trắng đồng đều cũ.
- **Liên kết dòng chảy:** vùng nhận nước bất quy tắc nối với trục sông chữ S, kèm những gợn ngắn, bọt thấp và các đoạn xoáy quanh đá. Giữ nguyên đường đi sông, hình dáng và cao độ mặt hồ y=9.07. Đường tràn nước được dựng lại, vẫn rơi từ hồ cao xuống vùng sông thấp.
- **Tiếp xúc cây ven nước:** giữ cao độ các lớp giấy đỡ cây/hoa trên sông bằng những mặt nước cùng màu xanh. Điều này tránh việc thay độ dày/mặt nước làm cây tự hạ theo raycast. Sau sửa, toàn bộ hình học/vị trí cây ngoài vùng mới khớp bản trước.

Các mảnh tĩnh mới trong cụm gorge được gộp theo material, giữ nguyên normal/UV và đường cắt. Chỉ gộp phần mới, không thay quy trình gộp cây hay các phần còn lại của scene.

Thư viện Papercraft vẫn là 0.7.0; sáu file vendor trùng SHA-256 cũ. Chất giấy sạch, matte và fibre nhẹ được giữ nguyên.

## Render thực tế để duyệt

Bản trước được phục vụ từ bản sao nguyên vẹn commit a4bc7ab. Bản sau từ prototype hiện tại. Cùng Chromium, DPR=1, camera và ánh sáng cho từng cặp; không dùng ảnh concept thay cho render.

| Góc | Trước | Sau |
| --- | --- | --- |
| Toàn cảnh dọc 1080×1920 | [Ảnh](renders/reference-gorge/before/overview-1080x1920.png) | [Ảnh](renders/reference-gorge/after/overview-1080x1920.png) |
| Ngang 1920×1080, overview gốc | [Ảnh](renders/reference-gorge/before/overview-1920x1080.png) | [Ảnh](renders/reference-gorge/after/overview-1920x1080.png) |
| Ngang góc lùi toàn cảnh 1920×1080 | [Ảnh](renders/reference-gorge/before/wide-1920x1080.png) | [Ảnh](renders/reference-gorge/after/wide-1920x1080.png) |
| Hồ/vách/thác 1080×1920 | [Ảnh](renders/reference-gorge/before/falls-1080x1920.png) | [Ảnh](renders/reference-gorge/after/falls-1080x1920.png) |
| Góc nghiêng 1080×1920 | [Ảnh](renders/reference-gorge/before/oblique-1080x1920.png) | [Ảnh](renders/reference-gorge/after/oblique-1080x1920.png) |
| Cận cấu trúc giấy 1080×1920 | [Ảnh](renders/reference-gorge/before/craft-1080x1920.png) | [Ảnh](renders/reference-gorge/after/craft-1080x1920.png) |
| Camera gameplay prototype 1080×1920 | [Ảnh](renders/reference-gorge/before/game-1080x1920.png) | [Ảnh](renders/reference-gorge/after/game-1080x1920.png) |
| Góc ngang thấp gần tham chiếu 1920×1080 | [Ảnh](renders/reference-gorge/before/reference-1920x1080.png) | [Ảnh](renders/reference-gorge/after/reference-1920x1080.png) |

[Bảng so sánh 1800×2540](renders/reference-gorge/comparison-board.png) · [Trang so sánh](reference-gorge-comparison.html).

Góc `reference` chỉ thêm trong script chụp: target `[0,5,-10]`, distance 45, pitch 23°, yaw 0°. Áp dụng giống nhau cho trước/sau. Các góc camera có sẵn và camera game chính không đổi.

Đã quan sát các ảnh thử và tinh chỉnh: bỏ cảm giác mặt cột trơn, bỏ các mảng hình mũi tên mang tính trang trí, tách mặt đá thành phiến gãy, giảm vệt nước đều nhau và thu nhỏ lớp bọt phủ ngang mép thác. Đã xem trực tiếp ảnh cuối góc tham chiếu và bảng so sánh gồm các góc cũ.

## Kiểm chứng

- `node validate-reference-gorge.cjs`: PASS. Source ngoài ba vùng cho phép trùng bản trước; Papercraft không đổi. **794 mesh ngoài vùng nước/vách trùng hash hình học, nhóm vật liệu, vật liệu, ma trận thế giới và cờ bóng.**
- Không có page/console error, position/normal không hữu hạn hoặc index không hợp lệ. **0 tam giác suy biến** trong vùng mới ở ngưỡng bình phương tích có hướng <1e−14.
- `python compare-reference-gorge.py`: PASS. Khi ẩn toàn bộ vùng nước/vách được sửa ở cả hai bản, ảnh overview và falls đều có **0/2.073.600 pixel khác biệt**. Tất cả ảnh nguồn đúng 1080×1920 hoặc 1920×1080.
- `npm run build`: PASS. Còn cảnh báo bundle trên 500 kB; không mở rộng sang tối ưu build ngoài phạm vi.
- Kiểm tra cú pháp JS/CJS và whitespace source: PASS.

Dữ liệu: [scope-validation.json](renders/reference-gorge/scope-validation.json), [render-comparison.json](renders/reference-gorge/render-comparison.json), [trước](renders/reference-gorge/before/validation.json), [sau](renders/reference-gorge/after/validation.json), [build log](renders/reference-gorge/build.log).

## Chi phí render thực đo

Cùng camera overview và viewport 1080×1920. Calls/triangles lấy trực tiếp từ `renderer.info.render` sau render, bao gồm các lượt mà bộ đếm ghi nhận; không phải số tam giác hình học duy nhất.

| Chỉ số | Trước | Sau | Chênh lệch |
| --- | ---: | ---: | ---: |
| Thành phần giấy theo bộ đếm dựng hình | 4.515 | 4.780 | +265 (+5,87%) |
| Mesh toàn cảnh | 923 | 872 | −51 |
| Geometry toàn cảnh | 923 | 872 | −51 |
| Material đang dùng | 260 | 243 | −17 |
| Draw calls | 3.404 | 3.092 | −312 (−9,17%) |
| Triangles theo renderer | 2.274.168 | 2.374.080 | +99.912 (+4,39%) |
| Mesh vùng nước/hồ/vách được sửa | 129 | 78 | −51 |

Bộ đếm giấy bao gồm cả những phiến cắt trực tiếp trong module mới và các thành phần thực vật đã gộp của prototype. Mesh giảm nhờ gộp phần mới; số phiến và tam giác tăng do mặt đá có thêm cấu trúc gãy. Không đo FPS/frame time đại diện thiết bị thật, không suy ra FPS từ các số đếm này, không benchmark game 60 người chơi.

## File và tái lập

- `scene.js`: nối module mới; sửa ba vùng nước/hồ/cụm vách.
- `reference-gorge.js`: hình học đá, chân vách, rêu/cỏ cục bộ, dòng thác và bọt; gộp riêng các mảnh tĩnh mới.
- `capture-reference-gorge.cjs`, `validate-reference-gorge.cjs`, `compare-reference-gorge.py`: capture và kiểm chứng bản sửa này; giữ nguyên script/bộ ảnh các lần trước.
- `reference-gorge-comparison.html`, báo cáo này, `renders/reference-gorge/`, và bundle build prototype trong `dist/`.

Tái lập: phục vụ bản sao a4bc7ab ở cổng 3004, bản hiện tại ở cổng 3000; chạy `PHASE=before node capture-reference-gorge.cjs`, `PHASE=after node capture-reference-gorge.cjs`, rồi hai lệnh validation bên trên. Trang so sánh đọc các PNG đã xuất. Bảng ảnh là screenshot toàn trang ở chiều rộng 1800 px.

## Giới hạn và trạng thái duyệt

Đây là bản chuyển ngôn ngữ của ảnh sang nghệ thuật giấy, không phải tái tạo phong cách tranh hoặc độ chi tiết vi mô y hệt ảnh. Các mặt đá và vệt nước vẫn có nét cắt/gấp cách điệu; bọt chưa có độ tơi, sương nước và chuyển động như nước thật. Nước hiện là tạo hình tĩnh của prototype, chưa thêm mô phỏng hay hệ thống tương tác/hoạt ảnh nước vào game chính.

Chưa kiểm thử trên điện thoại thật, phiên TikTok LIVE hoặc mọi góc camera tự do. Kiểm tra tam giác và quan sát ảnh không phải phép kiểm tra tự giao đầy đủ giữa mọi mảnh giấy. Không dùng build/validation để tự công nhận chất lượng thẩm mỹ. Giữ bản này để người dùng duyệt hình ảnh; không tích hợp vào map chính hoặc triển khai giai đoạn khác.
