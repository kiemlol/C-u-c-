# Sông Mơ — Stage 0.1: Targeted Cliff Refinement

Ngày kiểm tra: 2026-12-10. Nhánh: `codex/map-redesign-v2-stage-0`.

Nền nghệ thuật: Stage 0 tại `3aa71ac29c0958b9e732eef14c98e4a8e435f62e`.
Commit Stage 0.1A `fe77480fd537e04e5b8921221eac2a64947d9124` được giữ trong lịch sử. Đây là thay đổi tiếp nối, không reset, rebase, merge hoặc force push.

## Phạm vi và cách khôi phục

Đã đối chiếu mã và render Stage 0 với Stage 0.1A. Khôi phục `scene.js` từ Stage 0 bằng `git show`, sau đó chỉ thay thân hàm `cliff(cx,cz,side)`. Kiểm chứng bằng so sánh byte: toàn bộ nội dung ngoài hàm này giống Stage 0. Vì vậy núi, đồi, địa hình nền, hồ, cao độ hồ, sông, thác, cây, hoa, ánh sáng, bảng màu và các camera của prototype trở lại đúng cách tạo hình Stage 0.

Các file nghiên cứu Stage 0.1A cũ vẫn còn để bảo toàn kết quả lịch sử, nhưng `scene.js` hiện tại không import `landforms.js` hoặc `static-paper.js`. Không thay thư viện Papercraft 0.7.0; sáu file vendor có SHA-256 khớp bộ hash Stage 0. Không có thay đổi ở source game chính.

## Hình học vách mới

Stage 0 dùng 18 dải giấy cao trên mỗi vai thác, cùng hướng và cùng bề rộng cơ bản. Thay bằng ba khối đá giấy lớn, không cùng chiều cao/bề rộng, trên mỗi vai thác:

- Mỗi khối được ghép từ ba mặt giấy có nếp gấp lệch, hai mặt trả bên và mặt giấy đậy đỉnh. Cấu trúc có chiều sâu nhìn được ở góc nghiêng, không dùng mô hình núi thông thường phủ texture.
- Đường đỉnh bất đối xứng, mặt đá biến thiên bề rộng theo chiều cao, có độ nghiêng và vùng lõm cục bộ. Các khối chồng lấn để tạo khe giữa những mặt đá sáng/tối.
- Một phiến gãy chéo đi theo mặt cha trên mỗi khối; không dùng mảng trang trí phẳng thay cho cấu trúc vách.
- Bốn gờ đá cục bộ trên mỗi vai, mỗi gờ ba lớp giấy cắt với đường biên cong bất đối xứng. Gờ nằm ở các cao độ khác nhau, không nối thành đường đồng mức chạy xuống mặt đất.
- Giữ năm màu vách xanh xám của Stage 0, giấy, độ nhám, ánh sáng và bóng đổ cũ. Không lấy màu giấy nâu của ảnh tham chiếu.

Chỉ hình học vách mới được căn vào AABB thế giới đo từ vách Stage 0, riêng cho hai phía. Kiểm tra sai số cho phép dưới `0.00002` đơn vị; kết quả đo trùng các giới hạn cũ. Độ cao vách vẫn khoảng y=1.280–15.125; hồ và thác không được dịch chuyển để vừa vách mới. AABB chứng minh giới hạn không gian, không đồng nghĩa thể tích đặc bên trong hai cách lắp giấy là bằng nhau.

Đã quan sát và tinh chỉnh hai vòng render: vòng đầu còn cảm giác cột có mái/gờ giống ban công; vòng cuối làm đỉnh và bề rộng bất quy tắc, dùng phiến gãy chéo, gờ có đường cắt cong và căn lại giới hạn vách. Không tinh chỉnh các đối tượng ngoài vách.

## Bộ render thực tế

Tất cả PNG được chụp từ prototype Three.js chạy trong Chromium, không sử dụng ảnh AI. Pixel ratio 1. Hai bản dùng cùng kích thước ảnh, camera và ánh sáng.

| Góc | Stage 0 | Vách mới |
| --- | --- | --- |
| Dọc 1080×1920 | [Trước](renders/targeted-cliff/before/overview-1080x1920.png) | [Sau](renders/targeted-cliff/after/overview-1080x1920.png) |
| Ngang 1920×1080 — camera overview Stage 0 | [Trước](renders/targeted-cliff/before/overview-1920x1080.png) | [Sau](renders/targeted-cliff/after/overview-1920x1080.png) |
| Ngang 1920×1080 — camera lùi để thấy nhiều cảnh hơn | [Trước](renders/targeted-cliff/before/wide-1920x1080.png) | [Sau](renders/targeted-cliff/after/wide-1920x1080.png) |
| Vách, hồ và thác 1080×1920 | [Trước](renders/targeted-cliff/before/falls-1080x1920.png) | [Sau](renders/targeted-cliff/after/falls-1080x1920.png) |
| Góc nghiêng, cao độ hồ 1080×1920 | [Trước](renders/targeted-cliff/before/oblique-1080x1920.png) | [Sau](renders/targeted-cliff/after/oblique-1080x1920.png) |
| Cận mép giấy 1080×1920 | [Trước](renders/targeted-cliff/before/craft-1080x1920.png) | [Sau](renders/targeted-cliff/after/craft-1080x1920.png) |
| Camera gameplay của prototype 1080×1920 | [Trước](renders/targeted-cliff/before/game-1080x1920.png) | [Sau](renders/targeted-cliff/after/game-1080x1920.png) |

[Bảng so sánh trực tiếp 1800×1986](renders/targeted-cliff/comparison-board.png), dựng bằng [trang so sánh](cliff-comparison.html).

Hai camera bổ sung chỉ được thêm trong script chụp, giống nhau ở hai bản: oblique target `[0,7,-10]`, distance 57, pitch 37°, yaw 32°; wide target `[0,8,-5]`, distance 156, pitch 49°, yaw 0°. Các camera có sẵn của Stage 0 không đổi; camera game chính không được sửa.

## Kiểm chứng bảo tồn cảnh và build

- `node validate-cliff-scope.cjs`: PASS. Mã ngoài `cliff()` giống Stage 0; thư viện nguyên trạng; 861 mesh ngoài vách trùng hash hình học, index, nhóm vật liệu, vật liệu/màu, ma trận thế giới và cờ bóng; camera trùng nhau; không có page/console error; tọa độ và normal hữu hạn.
- `python compare-cliff-renders.py`: PASS. Khi ẩn vách và bóng của vách ở cả hai bản, ảnh overview và falls đều có **0 pixel khác biệt trên 2.073.600 pixel**. Đây là ảnh đối chứng phục vụ kiểm tra, không phải ảnh nghiệm thu nghệ thuật. Giới hạn AABB vách và kích thước ảnh đạt kiểm tra.
- `npm run build`: PASS, Vite 7.3.8. Còn cảnh báo bundle lớn hơn 500 kB; không thay cấu trúc build hoặc tối ưu ngoài phạm vi.
- Đã trực tiếp xem bảng so sánh, toàn cảnh dọc, góc hồ/thác và góc nghiêng. Không thấy mảng vỡ, mặt thiếu nghiêm trọng hoặc vách che ngang dòng thác ở các góc xuất. Hồ vẫn đọc rõ là mặt nước trên cao; vách vẫn cao và dốc, tách khỏi địa hình bên dưới.

Dữ liệu máy đọc: [scope-validation.json](renders/targeted-cliff/scope-validation.json), [render-comparison.json](renders/targeted-cliff/render-comparison.json), [trước](renders/targeted-cliff/before/validation.json), [sau](renders/targeted-cliff/after/validation.json), [build log](renders/targeted-cliff/build.log).

## Chi phí render đo được

Cùng trình duyệt, viewport 1080×1920, camera overview và cấu hình bóng Stage 0. Số calls/triangles lấy trực tiếp từ `renderer.info.render` sau render, bao gồm chi phí các lượt render mà bộ đếm ghi nhận; không phải số tam giác hình học duy nhất và không phải benchmark game 60 người chơi.

| Chỉ số | Stage 0 | Vách mới | Thay đổi |
| --- | ---: | ---: | ---: |
| Thành phần giấy theo bộ đếm `sheetCount` | 4.489 | 4.519 | +30 (+0,67%) |
| Mesh toàn cảnh | 897 | 927 | +30 (+3,34%) |
| Geometry toàn cảnh | 897 | 927 | +30 (+3,34%) |
| Material đang dùng | 257 | 262 | +5 (+1,95%) |
| Draw calls | 3.300 | 3.420 | +120 (+3,64%) |
| Triangles theo renderer | 2.299.416 | 2.304.360 | +4.944 (+0,22%) |
| Mesh riêng vách | 36 | 66 | +30 |

Bộ đếm giấy bao gồm những thành phần thực vật đã gộp trong Stage 0, nên khác số mesh. Không tối ưu/gộp lại các thành phần khác. Không báo FPS hoặc frame time: lần kiểm tra này chạy render tĩnh trong Chromium headless, không có phép đo runtime đại diện thiết bị người chơi. Các số liệu trên là số đếm render thực tế, không suy ra FPS từ chúng.

## File thay đổi

- `scene.js`: khôi phục nền Stage 0 và thay riêng hàm vách.
- `capture-cliffs.cjs`: chụp cùng góc, lấy số đếm và hash hình học ngoài vách.
- `validate-cliff-scope.cjs`, `compare-cliff-renders.py`: kiểm tra phạm vi, thư viện, pixel đối chứng, AABB và độ phân giải.
- `cliff-comparison.html`: trang so sánh ảnh, độc lập với UI game.
- `CLIFF_REFINEMENT_REPORT.md`: báo cáo kỹ thuật này.
- `renders/targeted-cliff/`: ảnh trước/sau, bảng so sánh, số liệu và log.
- `dist/index.html` và bundle `dist/assets/index-*.js`: kết quả build prototype; bundle cũ được thay bằng bundle mới.

Để chụp lại, phục vụ bản Stage 0 nguyên vẹn ở cổng 3004 và prototype hiện tại ở cổng 3006; chạy lần lượt `PHASE=before node capture-cliffs.cjs`, `PHASE=after node capture-cliffs.cjs`, hai script validation trên. Trang `cliff-comparison.html` đọc các ảnh đã chụp; bảng PNG là screenshot toàn trang tại viewport rộng 1800 px.

## Hạn chế và trạng thái duyệt

Vách vẫn mang tạo hình giấy cách điệu. Các hốc là vùng lõm và khoảng hở chồng lắp, chưa phải hang xuyên khối phức tạp. Một số gờ còn khá rõ hình phiến độc lập khi nhìn rất gần; đây là điểm cần người dùng đánh giá trên ảnh, không tự coi build thành công là đạt chuẩn thẩm mỹ. Việc giữ AABB không đo được cảm nhận khối tích; cần duyệt trực quan phần này.

Kiểm tra hình học gồm tọa độ/normal hữu hạn, hash bảo tồn, bounds và quan sát các góc render; chưa phải kiểm tra tự giao đầy đủ của mọi cặp tam giác. Chưa kiểm chứng trên điện thoại thật hoặc trong phiên TikTok LIVE 60 người chơi. Prototype không được tích hợp vào game chính. Dừng sau commit này để người dùng duyệt; không tiếp tục Stage 0.1B hoặc nâng cấp cảnh quan khác.
