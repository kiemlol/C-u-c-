# Sông Mơ — Mở rộng đất quanh hồ trên thác

2026-12-11 · nhánh `codex/map-redesign-v2-stage-0` · bản trước: `e9626a6786b6f037d42f4a8109a346a186412869`.

Chỉ thêm/sửa bờ đất hồ thượng lưu và cây tại bờ này trong prototype. Không tích hợp vào game chính, không thêm nhân vật hoặc logic câu cá.

## Phần đã làm

- Thêm vành đất hình chữ C ôm theo đường biên hồ hiện có. Bờ rộng hơn ở hai bên và phía sau; cửa tràn xuống thác được chừa mở.
- Mặt đứng chủ yếu nằm quanh y=9.23, nhỉnh hơn mặt nước y=9.125. Hai vai gần cửa thác nâng nhẹ để nối với đỉnh vách. Không đổi hình dáng, vị trí hoặc cao độ mặt nước.
- Dùng lớp đất, mặt cỏ, mép bờ thấp và các mặt giấy gấp phía ngoài nối xuống địa hình cũ. Các mảng cỏ sáng tách thành ba đoạn mềm, tránh cảm giác một đường đua đều quanh hồ.
- Bố trí tám khoảng đứng dự kiến quanh bờ. Bề rộng bờ tại các tâm này khoảng 3.86–5.58 đơn vị prototype; mỗi khoảng được kiểm tra trong vùng đường kính 2.1 đơn vị.
- Thêm hai cây tùng nhỏ ở mép ngoài hai bên phía sau, dùng nguyên cách tạo hình cây hiện có, scale 0.65 và 0.60. Các cây cũ sát hồ bám lên mặt đất mới bằng cơ chế `groundY` có sẵn.
- Dịch riêng cây hoa sát bờ từ x=−9 sang x=−11, giữ z=−17, để chân cây nằm trên đất thay vì trong nước. Không đổi phương pháp làm hoa hoặc cây.
- Gộp riêng hình học của hai cây mới theo material. Loại 5.600 tam giác không có diện tích ở các đầu lá của hai cây mới; không thay mẫu lá, các mặt nhìn thấy hoặc hình học cây cũ.

Không sửa `reference-gorge.js`, thư viện Papercraft, shader, ánh sáng, camera hoặc địa hình ngoài khu vực bờ mới. Nước, sông, thác và vách đá giữ nguyên hình học/vật liệu của bản trước; đất mới có thể che một phần các mặt cũ nằm bên dưới, đúng vai trò mở rộng bờ.

## Ảnh render thực tế

| Góc | Trước | Sau |
| --- | --- | --- |
| Bờ hồ từ trên, 1920×1080 | [Ảnh](renders/upper-lake-shore/before/shore-1920x1080.png) | [Ảnh](renders/upper-lake-shore/after/shore-1920x1080.png) |
| Cận khoảng bờ, 1920×1080 | [Ảnh](renders/upper-lake-shore/before/fishing-1920x1080.png) | [Ảnh](renders/upper-lake-shore/after/fishing-1920x1080.png) |
| Ngang hồ/thác, 1920×1080 | [Ảnh](renders/upper-lake-shore/before/reference-1920x1080.png) | [Ảnh](renders/upper-lake-shore/after/reference-1920x1080.png) |
| Toàn cảnh ngang, 1920×1080 | [Ảnh](renders/upper-lake-shore/before/overview-1920x1080.png) | [Ảnh](renders/upper-lake-shore/after/overview-1920x1080.png) |
| Toàn cảnh dọc, 1080×1920 | [Ảnh](renders/upper-lake-shore/before/overview-1080x1920.png) | [Ảnh](renders/upper-lake-shore/after/overview-1080x1920.png) |
| Hồ và cửa thác, 1080×1920 | [Ảnh](renders/upper-lake-shore/before/falls-1080x1920.png) | [Ảnh](renders/upper-lake-shore/after/falls-1080x1920.png) |
| Góc nghiêng, 1080×1920 | [Ảnh](renders/upper-lake-shore/before/oblique-1080x1920.png) | [Ảnh](renders/upper-lake-shore/after/oblique-1080x1920.png) |
| Camera gameplay prototype, 1080×1920 | [Ảnh](renders/upper-lake-shore/before/game-1080x1920.png) | [Ảnh](renders/upper-lake-shore/after/game-1080x1920.png) |

[Bảng so sánh](renders/upper-lake-shore/comparison-board.png) · [Trang so sánh](upper-lake-shore-comparison.html).

Ảnh được chụp từ prototype thực trong Chromium, DPR=1; trước/sau dùng cùng camera và ánh sáng. Các góc `shore` (target `[0,9,-23]`, distance 58, pitch 57°, yaw 0°) và `fishing` (target `[-11.5,9,-21]`, distance 31, pitch 50°, yaw −32°) chỉ thêm trong script chụp. Camera hiện có không đổi. Đã quan sát ảnh thử và ảnh cuối; tinh chỉnh mảng cỏ, tiếp giáp cửa thác và vị trí cây sát nước.

## Kiểm tra

- `node validate-upper-shore.cjs`: PASS. Sau khi bỏ hai block bổ sung/import và hoàn nguyên riêng tọa độ cây hoa được phép đổi, source trùng từng byte với bản trước. Module gorge và sáu file Papercraft vendor giữ nguyên hash.
- **78 mesh nước/hồ/sông/thác/vách trùng hash hình học, nhóm vật liệu, vật liệu, ma trận thế giới và cờ bóng** giữa trước/sau.
- Tám khoảng đứng đều có đủ mặt đất ở 13 mẫu đo (tâm + biên), đường kính 2.1. Không có vật cản được phát hiện bằng các tia mẫu trong khoảng cao 3.6 đơn vị trên mặt đất; bỏ qua vật ở cao hơn như chim trên trời. Chênh cao lớn nhất giữa các mẫu trong một khoảng là khoảng 0.117 đơn vị.
- Không có page/console error, giá trị position/normal không hữu hạn, index không hợp lệ hoặc tam giác suy biến trong phần mới sau khi làm sạch đầu lá.
- `npm run build`: PASS. Còn cảnh báo bundle trên 500 kB; không sửa build hoặc tối ưu ngoài phạm vi.
- Kiểm tra cú pháp JS/CJS và whitespace source: PASS.

Dữ liệu: [scope-validation.json](renders/upper-lake-shore/scope-validation.json), [trước](renders/upper-lake-shore/before/validation.json), [sau](renders/upper-lake-shore/after/validation.json), [render-cost.json](renders/upper-lake-shore/render-cost.json), [build log](renders/upper-lake-shore/build.log).

## Chi phí render đo được

Cùng camera overview và viewport 1080×1920. Calls/triangles lấy từ `renderer.info.render`, bao gồm các lượt mà renderer ghi nhận, không phải số tam giác hình học duy nhất.

| Chỉ số | Trước | Sau |
| --- | ---: | ---: |
| Thành phần giấy theo bộ đếm | 4.780 | 5.284 |
| Mesh / geometry toàn cảnh | 872 / 872 | 894 / 894 |
| Material đang dùng | 243 | 263 |
| Draw calls | 3.092 | 3.156 |
| Triangles theo renderer | 2.374.080 | 2.613.680 |
| Mesh bờ mới và hai cây mới | 0 | 22 |

Draw calls tăng khoảng 2.1%, triangles tăng khoảng 10.1%, phần lớn do hai cây dùng chi tiết của mẫu cây hiện có. Không đo FPS trên thiết bị thật hoặc benchmark 60 người chơi.

## File và giới hạn

File thay đổi: `scene.js`; `upper-lake-shore.js`; script capture/validation, trang so sánh và báo cáo của lần sửa này; `renders/upper-lake-shore/`; bundle prototype trong `dist/`. Giữ nguyên các module, báo cáo và ảnh của các lần trước.

Tái lập: bản sao e9626a6 ở cổng 3004, bản hiện tại ở cổng 3000; chạy `PHASE=before node capture-upper-shore.cjs`, `PHASE=after node capture-upper-shore.cjs`, rồi `node validate-upper-shore.cjs`. Bảng ảnh là screenshot toàn trang so sánh rộng 1800 px.

Các khoảng đứng trong `root.userData.upperLakeShore` là đề xuất bố cục cho bước sau. Chưa kiểm tra với model nhân vật thật, cần câu, animation, NavMesh hoặc va chạm liên tục; chưa nối các tọa độ này vào hệ thống spawn/gameplay. Kiểm tra tia mẫu không phải chứng nhận tương tác đầy đủ. Không sửa phần nào khác của game; dừng để người dùng duyệt bờ hồ.
