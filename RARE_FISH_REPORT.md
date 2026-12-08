# Linh ngư quý hiếm — Sông Mơ

Nguồn tham khảo: [12 ảnh do người dùng cung cấp](https://drive.google.com/drive/folders/1V14CtXgVinNZnnAr7hI0gGjmBJ-kdmkJ). Các mẫu được dựng lại bằng hình học giấy và nét in thủ tục, không nhúng ảnh gốc hoặc watermark. Thứ tự bên dưới khớp thứ tự trên [bảng mẫu đã render](reports/rare-fish-atlas.jpg).

## Danh mục

| Mẫu | Tên trong game | ID | Size | Điểm | Trọng số |
| --- | --- | --- | ---: | ---: | ---: |
| 1 | Cốt Ngư Hổ Phách | `amber-bonefish` | 2.65 | 1400 | 0.24 |
| 2 | Hắc Giáp Long Sa | `obsidian-dragonshark` | 3.55 | 2200 | 0.16 |
| 3 | Phượng Ngư Ngũ Sắc | `rainbow-phoenixfish` | 3.5 | 2800 | 0.12 |
| 4 | Kim Giáp Long Sa | `bronze-dragonshark` | 3.3 | 1900 | 0.2 |
| 5 | Thủy Long Cổ Mộc | `tidal-elder-dragon` | 3.55 | 3000 | 0.1 |
| 6 | Viêm Long Xích Diệm | `inferno-antlerfish` | 4.05 | 3600 | 0.08 |
| 7 | Bích Giáp Độc Nhãn | `jade-cyclops` | 2.45 | 1500 | 0.22 |
| 8 | Huyết Nhãn Ma Ngư | `blood-eye-devourer` | 3.1 | 2100 | 0.17 |
| 9 | Xích Long Nanh Băng | `crimson-tusk-dragon` | 3.8 | 3200 | 0.1 |
| 10 | Lam Nhãn Ma Ngư | `azure-eye-devourer` | 3.2 | 2400 | 0.14 |
| 11 | Băng Long Lưu Ly | `glacier-crystal-dragon` | 3.65 | 3400 | 0.09 |
| 12 | U Minh Quỷ Ngư | `abyss-ghostfish` | 3.5 | 2600 | 0.13 |

Đặc điểm giữ từ từng mẫu: (1) xương vàng và gai ngà; (2/4) long sa giáp đen/đồng cùng khe mang xương; (3) vây phượng nhiều màu và đuôi quạt trắng; (5) thủy long xanh, sừng nhánh, râu vàng và đuôi xoáy; (6) mặt nạ ngà, sừng nhánh và râu lửa; (7) thân tròn xanh ngọc, một mắt lớn và ngà; (8/10) ma ngư đen, mắt đỏ/xanh và vây rách; (9) xích long, sừng/nanh ngà và hoa văn xanh; (11) giáp vảy xanh và vây tinh thể; (12) thân u minh bụng lớn, mắt đỏ nhỏ và vây dài.

Tất cả dùng giấy matte dày 0,065, mép cắt nâu mảnh, bảng màu hợp với cảnh Papercraft hiện có. Hai cặp biến thể 2/4 và 8/10 dùng chung cấu trúc gốc như ảnh tham khảo; tổng cộng có 10 cấu trúc hình dáng khác nhau.

## Tích hợp

- `rare-fish.js`: thông số, các đường cắt và lớp in của 12 loài; SVG sổ tay dựng từ cùng dữ liệu hình dáng, có clipping cho lớp vảy.
- `rare-fish-assets.js`: ráp thân, giáp đầu, sừng, mắt, râu, hàm, vây và khớp đuôi thành các thẻ giấy 3D.
- `fish-assets.js`: cache và clone mẫu; giữ nguyên bộ dựng 12 cá cũ, chọn bộ dựng riêng cho loài mới.
- `river-life.js`: dùng factory chung, thêm rung nhẹ vây cá mới; thứ tự khớp thân/vây trên/vây dưới/đuôi giữ nguyên. Gốc mô hình luôn là miệng nên cá quẫy vẫn bám mồi. Cá nhảy môi trường giữ bộ 12 loài cũ.
- `game.js`: nối 12 loài mới vào cuối danh mục. Chỉ số cá cũ 0–11 giữ nguyên; dữ liệu lưu và điểm cũ vẫn tương thích.
- `scene.js` và `style.css`: sổ tay và hướng dẫn nhận tổng 24 loài, SVG co theo thẻ trên điện thoại.

Trọng số loài mới cộng lại **1.75**, trên tổng **103.75**; xác suất gộp khoảng **1.69%** trong một lượt weighted roll đầy đủ khi không có khóa. Trọng số, điểm và kích thước các cá cũ không đổi. Khi phòng đang khóa cá to hoặc lượt câu chỉ cho phép cá nhỏ, các loài mới bị loại khỏi tập chọn vì đều có size ≥ 1,9. Không tạo hàng đợi cá quý hiếm. Chúng dùng nguyên phase câu, cộng điểm, xếp hạng và ưu tiên camera cá to hiện có. Không sửa camera profile, framing, chuyển động hoặc runtime Papercraft.

## Kiểm thử

- `npm test`: toàn bộ suite game, camera, framing, khóa cá to, mô phỏng 600 giây/24 người và suite cá quý hiếm mới.
- Suite mới kiểm tra danh mục, tương thích index cũ, weighted roll từng loài, outline không tự cắt, 10 anatomy, clone độc lập, khớp đuôi, miệng tại gốc, chuẩn hóa kích thước, SVG đồng nhất, lưu catch/điểm và khóa cá to.
- `npm run build`: production Vite.
- Browser Playwright thực tế: render đủ 12 mẫu; bắt lần lượt cả 12, kiểm tra phase showcase, cá còn bám mồi, toàn bộ bounds cá/người/tên trong safe framing, cùng-step từ chối cá to thứ hai, điểm cộng sau display, khóa giải phóng sau recast, sổ tay 24 loài và lưu sau reload. Kiểm tra điện thoại 390×844 không tràn ngang.
- Các browser regression: core UI/gameplay, river cycle, room lock/bridge/Manual và cinematic 390×844, 1440×900, 1080×1920.

Kết quả: toàn bộ unit test và build thành công. Mô phỏng 600 giây/24 người ghi nhận tối đa **1** chu kỳ cá to đồng thời. Cả 12 lượt bắt cá mới đều có phase showcase, sai lệch miệng/mồi khoảng **0,02 world unit**, **0** bounding points ngoài safe framing và không có lỗi JavaScript. Lưu/reload giữ đủ 12 loài đã khám phá.

- [Kết quả 12 lượt bắt cá](reports/rare-fish-browser.json)
- [Browser regression](reports/rare-fish-browser-regression.txt) · [Ba kích thước camera](reports/rare-fish-cinematic-regression.json)
- [Log unit test và mô phỏng 10 phút](reports/rare-fish-unit-tests.txt)
- [Bảng 12 mẫu](reports/rare-fish-atlas.jpg)
- [Khoe phượng ngư](reports/rare-fish-phoenix-showcase.jpg) · [Khoe viêm long](reports/rare-fish-fire-dragon-showcase.jpg)
- [Khoe độc nhãn](reports/rare-fish-cyclops-showcase.jpg) · [Khoe băng long](reports/rare-fish-crystal-showcase.jpg)
- [Sổ tay](reports/rare-fish-notebook.jpg) · [Sổ tay trên điện thoại](reports/rare-fish-notebook-mobile.jpg)

Chứng cứ và kết quả cuối cùng được lưu trong thư mục `reports/`. Studio thử asset tại `tests/rare-fish-studio.html` dùng cùng factory/model/material với game, không nằm trong bundle production. Ảnh showcase là ảnh chụp game production.

## Giới hạn

Các mẫu được chuyển thể thành thẻ giấy nhiều lớp, vì vậy độ nổi và số chi tiết được giản lược so với concept gốc để đọc rõ ở kích thước livestream. Màu được hạ độ bão hòa theo ánh sáng của game. Build còn cảnh báo chunk JavaScript lớn hơn 500 kB của ứng dụng hiện có; build vẫn thành công. Cơ chế LIVE hiện có vẫn là mô phỏng; không bổ sung API TikTok trong thay đổi này.
