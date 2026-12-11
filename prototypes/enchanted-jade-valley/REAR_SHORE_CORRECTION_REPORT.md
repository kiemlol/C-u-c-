# Sông Mơ — Lùi đất về hai bên và phía sau hồ

2026-12-11 · nhánh `codex/map-redesign-v2-stage-0`.

Bản giữ vách làm chuẩn: `e9626a6786b6f037d42f4a8109a346a186412869` (trước khi mở đất). Bản đất bị phủ vách để so sánh: `e996b0ef855252aa9524654a5dc55ac25008860b`.

## Sửa đúng phần đất

- Bỏ toàn bộ hai dải đất vươn về mép trước hồ/cửa thác. Hai đầu bờ mới bắt đầu phía sau hai vai ngoài của cụm đá rồi vòng quanh phía sau hồ.
- Thu khoảng góc dựng bờ từ vành gần kín về vành phía sau. Hai mặt cắt kết thúc được xoay hướng ra sau, để cả lớp đất và phần sườn đỡ không chồm lên đỉnh/mặt vách.
- Bỏ phần nâng vai đất ở hai đầu vốn nhằm phủ tiếp vào vùng đá phía trước.
- Dành nguyên vùng z≥−17 cho bố cục trước hồ–vách cũ. Kiểm tra tất cả đỉnh của phần đất mới: z lớn nhất là **−17.30894**; không có đỉnh nào đi vào vùng dành nguyên này. Các tam giác đất đều nằm phía sau mặt phẳng giới hạn.
- Khôi phục tọa độ cây hoa ở mép trước về vị trí cũ x=−9, z=−17. Hai cây bổ sung theo bờ được lùi theo bố cục đất mới. Không đổi cách tạo hình cây.
- Dời các vị trí đứng dự kiến sang phần đất hai bên/phía sau, tránh cây và núi hiện hữu; không đổi núi để lấy chỗ.

Không sửa module nước/vách `reference-gorge.js`, hình học hồ, sông, thác, vách, shader, ánh sáng, camera hoặc gameplay. Không làm thêm đất ở tiếp giáp phía trước giữa hồ và vách. Lịch sử các bản trước được giữ nguyên.

## Kiểm chứng phần vách cũ

`node validate-rear-shore.cjs`: PASS.

- Source cảnh, sau khi bỏ import và hai block bổ sung bờ, trùng từng byte với e9626a6. Tọa độ cây hoa phía trước cũng trở lại đúng bản này.
- **78 mesh nước/hồ/sông/thác/vách giữ nguyên hash hình học, nhóm vật liệu, vật liệu, ma trận thế giới và cờ bóng.** Module gorge và sáu file vendor Papercraft không đổi.
- Không có page/console error, position/normal không hữu hạn, index sai hoặc tam giác suy biến trong phần mới.
- Tám khoảng đứng dự kiến vẫn qua kiểm tra 13 mẫu/vùng đường kính 2.1 và khoảng cao 3.6 đơn vị; chênh cao lớn nhất khoảng 0.0848. Đây là kiểm tra bố cục hình học, chưa nối vào nhân vật/NavMesh/gameplay.

`python compare-rear-cliffs.py`: PASS. Chụp lại bản e9626a6 và bản sửa ở cùng camera, ánh sáng và độ phân giải. Mask kiểm tra dùng vật liệu đơn sắc tạm thời để nhận diện các mặt đá vốn nhìn thấy, còn các vật khác vẫn ghi depth; không đưa vật liệu kiểm tra vào source scene.

| Góc | Pixel nội thất vách gốc được đối chiếu | Pixel vách bị mất | Pixel màu vách thay đổi |
| --- | ---: | ---: | ---: |
| Chính diện 1920×1080 | 578.567 | 0 | 0 |
| Hồ/thác 1080×1920 | 471.552 | 0 | 0 |

Mask dùng ngưỡng trắng >250 để loại các pixel biên antialias. Đây là kết quả riêng vùng vách nhìn thấy của bản gốc, không phải tuyên bố toàn bộ ảnh không đổi: đất và cây phía sau được phép khác.

[Scope validation](renders/rear-shore-correction/scope-validation.json) · [Đối chiếu pixel vách](renders/rear-shore-correction/cliff-pixel-comparison.json) · [Dữ liệu sau sửa](renders/rear-shore-correction/after/validation.json).

## Render thực tế

[Bảng so sánh](renders/rear-shore-correction/comparison-board.png) · [Trang so sánh](rear-shore-comparison.html).

- [Chính diện sau sửa, 1920×1080](renders/rear-shore-correction/after/reference-1920x1080.png) / [vách gốc](renders/rear-shore-correction/before/reference-1920x1080.png).
- [Bờ hai bên/phía sau, 1920×1080](renders/rear-shore-correction/after/shore-1920x1080.png).
- [Góc nghiêng, 1080×1920](renders/rear-shore-correction/after/oblique-1080x1920.png).
- [Hồ/thác, 1080×1920](renders/rear-shore-correction/after/falls-1080x1920.png).
- [Toàn cảnh dọc](renders/rear-shore-correction/after/overview-1080x1920.png) / [toàn cảnh ngang](renders/rear-shore-correction/after/overview-1920x1080.png).
- [Camera gameplay prototype](renders/rear-shore-correction/after/game-1080x1920.png) / [cận bờ](renders/rear-shore-correction/after/fishing-1920x1080.png).

Tất cả ảnh là render thật. Các góc chụp giữ thông số như lần trước; camera source không đổi. Đã xem ảnh chính diện thử và bộ ảnh so sánh cuối để xác nhận vách hiện lại đầy đủ.

## Build và chi phí

`npm run build`: PASS; còn cảnh báo bundle trên 500 kB. Kiểm tra cú pháp JS/CJS và whitespace source: PASS.

So với bản đất e996b0e, các số đếm tại camera overview 1080×1920 không tăng: 894 mesh/geometry, 263 material đang dùng, 3.156 draw calls, 2.613.680 triangles theo `renderer.info.render`, 5.284 thành phần giấy. [Chi phí so với bản đất bị phủ vách](renders/rear-shore-correction/cost-vs-rejected.json). Không đo FPS/thiết bị thật hoặc tải 60 người chơi.

File sửa: `upper-lake-shore.js`, một tọa độ cây được khôi phục trong `scene.js`, bộ capture/validation/so sánh mới, báo cáo này, `renders/rear-shore-correction/` và bundle prototype trong `dist/`. Không sửa game chính.

Tái lập: phục vụ bản sao e9626a6 ở cổng 3004, bản sửa ở cổng 3000; chạy `PHASE=before node capture-rear-shore.cjs`, `PHASE=after node capture-rear-shore.cjs`, `node validate-rear-shore.cjs`, `python compare-rear-cliffs.py`. Bảng ảnh là screenshot trang so sánh ở chiều rộng 1800 px.

Chưa thêm nhân vật hoặc logic câu cá. Dừng sau bản sửa này để người dùng duyệt phần đất hai bên/phía sau.
