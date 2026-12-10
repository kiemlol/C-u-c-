# Stage 0.1A — Organic Landform Refinement

Phạm vi: prototype `prototypes/enchanted-jade-valley/`, nhánh `codex/map-redesign-v2-stage-0`. Mốc Stage 0 là commit `3aa71ac29c0958b9e732eef14c98e4a8e435f62e`. Không tích hợp vào game chính, không thực hiện Stage 0.1B hoặc Stage 1.

## Chẩn đoán Stage 0

Đã đọc `scene.js`, các helper chế tạo giấy, capture, concept, README, HTML và validation; đối chiếu thư viện, ảnh đã lưu và chạy lại Stage 0 trong Chromium.

- Núi cũ dùng `tri = 1 - abs(((u * folds) % 1) * 2 - 1)` trên cùng profile. Tần suất gấp tuần hoàn và cùng phương dựng tạo cảm giác rèm accordion; nền phẳng ở chân không liên hệ với độ dốc bên dưới.
- Đồi cũ thu nhỏ cùng một outline theo `scale = 1 - k * .83`, đổi cao độ theo lớp. Dù outline có méo, quan hệ lồng đồng tâm vẫn tạo các miếng oval riêng rẽ.
- Vách cũ lặp 18 lá đứng quanh mỗi vai thác, cùng bề rộng và gần cùng phương. Silhouette có thể biến thiên nhưng cấu trúc vẫn đọc như hàng rào.
- Hồ có tám vòng ellipse làm đế và ba mặt nước lồng nhau. Vòng sáng liên tục cộng với đế nâng cao khiến hồ giống khay đặt riêng trên cảnh.
- Nhiều mesh giấy có hai nhóm vật liệu và cùng tham gia pass bóng; các bộ phận tĩnh nhỏ làm draw calls cao. Stage 0 có 897 mesh/geometry, 257 material đang dùng, 3.300 render calls và 2.299.416 tam giác qua các pass ở góc overview đã đo lại. Tổng tam giác geometry là 1.173.996; hai loại số không được đánh đồng.

## Phương pháp mới

### Cụm núi có đường sống riêng

`landforms.js` định nghĩa bảy cụm bằng đường sống không gian có đỉnh chính, vai phụ, yên và chân khác nhau. Hai phía mỗi đường sống là những sườn giấy rộng được uốn và gấp theo các đường chia không đều. Các khe lõm và nhánh sống chạy từ vai xuống chân; không có sóng gấp tuần hoàn, hàng tam giác hoặc billboard phong cảnh.

Mỗi mặt là tấm mỏng có hai mặt và cạnh cắt, không phải khối núi kín phủ texture. Chân sườn lấy cao độ từ cùng trường địa hình với các lớp giấy bên dưới. Cụm xa dùng lam sáng, không tạo thêm bóng lớn; các cụm gần đậm hơn và có nếp chuyển hướng rõ. Mũ giấy sáng chỉ gắn trên một phần vai đỉnh, không phủ cùng một công thức trắng lên toàn bộ silhouette.

### Địa hình liên tục và sườn đồi

Loại bỏ helper đồi lồng oval và các đế rời. Hai sườn thung lũng dùng những dải contour liên tục từ vùng núi đến hạ lưu, chia theo ba vùng không gian để giữ khả năng culling. Mỗi đường contour có bề rộng biến thiên riêng; sống đồi uốn dài, vùng trũng và khe địa hình làm thay đổi độ dốc giữa các dải.

Chỉ dựng phần dải thực sự lộ và một mép lap nhỏ, thay vì các tấm đầy nằm hoàn toàn dưới lớp trên. Mặt giấy có độ cong nhẹ, cao độ chuyển tiếp quanh hồ và các nếp đổi hướng. Khu vực thác được mở thành khe, tránh tấm đất xanh phủ kín mặt vách.

### Vách đá trong hệ thống núi

Thay hàng lá đứng bằng các vai đá rộng đi chéo từ cao độ bờ hồ xuống chân thác. Những phiến cắt uốn không đều lap lên vai đá theo hướng và độ nghiêng riêng, có phần nhô, phần trả vào và các bậc đá. Các lượt xem cận đã dẫn tới việc dời bốn phiến bị chôn trong nền để tránh chỉ lộ đầu nhọn; bốn phiến lộ cạnh được ghép thêm mặt trả bên để vẫn đọc được cấu trúc ở góc chéo Stage 0.

Miệng thác hiện có giữ mở tại x = ±2,85, z = −13,5. Không đổi đường đi, hình học dải thác, gợn hay splash của Stage 0; chỉ địa hình xung quanh được tái tạo.

### Hồ và bờ sông

Đường bờ hồ được định nghĩa bằng hai profile bất đối xứng, có vịnh lõm, mũi đất và vai hẹp dẫn vào miệng thác. Không còn đế ellipse hoặc viền kem bao trọn như khay. Mặt hồ chỉ được đổi outline để khớp bờ mới; vẫn là cùng giấy nước matte màu `#20939e`. Các cung trên mặt hồ, lotus, dòng sông chữ S và thác không được thiết kế lại.

Bờ thấp ở hạ lưu có dải sáng hẹp, chuyển sang sườn đất thoải; gần thác lùi ra để lộ khe và vai đá dốc. Các rễ cây lấy lại cao độ trên mặt giấy mới. Không thêm cây hoặc dùng props che hình học.

## Bảo toàn và tối ưu

- `vendor/lib` và phiên bản Papercraft 0.7.0 giữ nguyên. Vật liệu tiếp tục là `paperMaterial` và normal giấy nhẹ của Papercraft; ánh sáng, background, exposure và lens không đổi.
- Hàm `pine`, `flower`, `blossomTree`, `fern`, `leafGeometry`, `leafAt`, `branch`, `cloud` giữ nguyên byte so với Stage 0. Cách làm tùng và cánh hoa không bị thiết kế lại. Chỉ cao độ gốc được lấy theo nền mới qua helper đã có.
- Các đoạn tạo dải sông và toàn bộ thác/splash giữ nguyên byte. Nước hồ chỉ thay outline. Không thêm shader, animation, interaction hoặc fluid simulation.
- `static-paper.js` gộp mesh tĩnh theo vùng 18 × 22 đơn vị, domain, vật liệu, vai trò và cờ bóng. Phép gộp giữ tọa độ world, normal, UV, vật liệu và tam giác; không đơn giản hóa silhouette cây/hoa. Các đỉnh trùng được khôi phục về indexed geometry với tolerance `1e-6`, giữ riêng cạnh/normal/UV khác nhau để tránh tăng vertex buffer khi gộp. Mỗi cell có bounding box/sphere riêng, không gộp cả cảnh thành một mesh.
- Tam giác của thực vật hiện có chiếm phần lớn chi phí còn lại. Không thay phương pháp hoặc giảm segment của hoa/tùng để ép chỉ số giảm ngoài phạm vi.

## Kiểm chứng

`node validate-landforms.cjs` kiểm tra các hàm và đoạn source được bảo vệ, SHA-256 thư viện, các mã màu địa hình mới thuộc bảng màu đã duyệt, outline hồ không tự cắt, bề rộng hồ, miệng thác, trường cao độ hữu hạn và liên tục qua ranh giới vùng. Test độc lập cho static bake so sánh tam giác world-space/vật liệu/cờ bóng trước sau, có parent transform, indexed geometry và nhiều loại nhóm vật liệu.

Browser capture kiểm tra buffer position/normal hữu hạn, lỗi trang/console và các góc nhìn thực tế. Bộ ảnh so sánh dùng cùng camera record, viewport, DPR 1, renderer và các thông số sáng Stage 0. Các góc `mountains`, `terrain`, `lake` được đặt giống nhau ở cả hai bản. Không thay camera game chính.

Đã xuất thêm ảnh bỏ thực vật/decor và ảnh chỉ còn các cụm núi để kiểm tra hình học độc lập. Không dùng sương, bloom, ánh sáng mới hoặc ảnh AI để che hình học.

## Bộ ảnh thực tế

- [Bảng so sánh](renders/stage-0.1a/comparison-board.png).
- [Toàn cảnh dọc](renders/stage-0.1a/after/overview-1080x1920.png) · [toàn cảnh ngang 16:9](renders/stage-0.1a/after/overview-wide-1920x1080.png). Ảnh [framing ngang đúng camera Stage 0](renders/stage-0.1a/after/overview-1920x1080.png) được giữ riêng; góc toàn cảnh lùi 156 đơn vị được áp dụng giống nhau cho cả trước/sau, không sửa view game.
- [Núi và sườn](renders/stage-0.1a/after/mountains-1080x1920.png) · [địa hình](renders/stage-0.1a/after/terrain-1080x1920.png).
- [Vách/thác](renders/stage-0.1a/after/falls-1080x1920.png) · [hồ/đường bờ](renders/stage-0.1a/after/lake-1080x1920.png).
- [Cận cấu trúc](renders/stage-0.1a/after/craft-1080x1920.png) · [góc game](renders/stage-0.1a/after/game-1080x1920.png) · [thực vật giữ lại](renders/stage-0.1a/after/botanical-1080x1920.png).
- [Núi không cây](renders/stage-0.1a/after/mountains-no-vegetation.png) · [địa hình không cây](renders/stage-0.1a/after/terrain-no-vegetation.png) · [vách không cây](renders/stage-0.1a/after/falls-no-vegetation.png) · [chỉ hình học núi](renders/stage-0.1a/after/mountains-isolated.png) · [cụm núi nhìn chéo độc lập](renders/stage-0.1a/after/mountain-study-oblique.png).
- Ảnh tương ứng của Stage 0 nằm ở `renders/stage-0.1a/before/`; ảnh Stage 0 cũ ở `renders/` cũng được giữ lại.

## Tự đánh giá hình ảnh và giới hạn

Các lượt render cho thấy đã bỏ nếp accordion, hàng lá vách và đồi oval; bố cục có các đường sống, khe thác và bờ lõm/nhô liên tục hơn. Đã sửa việc sườn quá rộng, dải đất quá song song và phiến phụ chỉ lộ đầu nhọn. Các đánh giá này dựa trên ảnh toàn/cận và ảnh không cây, không dựa vào build hoặc số lượng tấm giấy.

Vẫn còn mảng sườn rộng và một số mép lap đọc khá đồ họa; các cụm núi cần được chủ dự án đánh giá về mức tự nhiên và độ tinh xảo, không tự coi là đã được duyệt “premium”. Tùng và mặt nước tĩnh vẫn mang ngôn ngữ Stage 0 theo phạm vi giữ nguyên. Không dùng các thay đổi ngoài phạm vi để sửa những điểm đó.

Runtime đo trên Chromium headless dùng **SwiftShader**, không có GPU điện thoại thật. Đây là vòng render tĩnh overview, không có 60 nhân vật, game logic hoặc nước động. FPS/frame interval là số đo thực trên máy này, không phải dự báo cho TikTok LIVE. Thời gian gọi render riêng không được gọi là GPU frame time; bảng dùng khoảng cách giữa các frame RAF. Chưa xác minh FPS trên thiết bị thật hoặc chi phí khi tích hợp phòng 60 người/Top 8.

Không kiểm tra giao cắt của mọi cặp tấm trong toàn cảnh như một hệ CAD; các lớp lap có giao nhau có chủ đích. Đã kiểm tra outline hồ, buffer, continuity, các góc cận và góc độc lập để tìm lỗi lộ rõ. Chưa có bài test nhân vật đi trên địa hình này vì chưa tích hợp gameplay.

## File thay đổi

- `scene.js`: nối hệ địa hình mới, domain, static bake và chế độ xem kiểm tra.
- `landforms.js`: cụm núi, contour địa hình, vai/phiến đá, đường bờ và outline hồ.
- `static-paper.js`: gộp tĩnh theo cell/material, giữ hình học.
- `capture-landforms.cjs`, `validate-landforms.cjs`: đo/capture so sánh và kiểm tra bảo toàn.
- `comparison.html`: bảng ảnh so sánh phục vụ duyệt.
- Báo cáo này, `renders/stage-0.1a/**` và bản build `dist/**` tương ứng.

Không thay file production của game, không sửa UI, nhân vật, cá, trang bị, save, camera, hệ 60 người/Top 8 hoặc thư viện. Không tạo AGENTS.md hoặc tài liệu quản lý/bàn giao mới.

## Chạy lại

Giữ một bản Stage 0 tại `3aa71ac` trên cổng 3004 và bản Stage 0.1A trên cổng 3006. Từ thư mục prototype hiện tại:

```sh
PHASE=before node capture-landforms.cjs
PHASE=after node capture-landforms.cjs
node validate-landforms.cjs
npm run build
```

Mặc định mỗi phép đo có 3 frame warm-up và 20 frame RAF. `BENCHMARK_FRAMES=0` chỉ dành cho vòng xem ảnh, không dùng số liệu đó để báo cáo FPS.


## Bảng so sánh kỹ thuật đo thực tế

| Chỉ số | Stage 0 | Stage 0.1A | Thay đổi |
| --- | ---: | ---: | ---: |
| Thành phần giấy (counter) | 4,489 | 4,477 | -0.27% |
| Mesh | 897 | 411 | -54.18% |
| Geometry | 897 | 411 | -54.18% |
| Material đang dùng | 257 | 140 | -45.53% |
| Draw calls qua các pass | 3,300 | 774 | -76.55% |
| Tam giác render qua các pass | 2,299,416 | 2,228,356 | -3.09% |
| Tam giác geometry | 1,173,996 | 1,133,696 | -3.43% |
| Đỉnh trong buffer | 2,282,930 | 720,634 | -68.43% |
| FPS quan sát (SwiftShader) | 0.252 | 0.322 | +27.83% |
| Frame interval median (ms) | 3,987.100 | 3,087.300 | -22.57% |
| Frame interval p95 (ms) | 4,262.700 | 3,468.800 | -18.62% |

Số đỉnh giảm nhờ indexed geometry sau gộp; không giảm số cánh hoa, không thay thuật toán tùng. FPS rất thấp phản ánh SwiftShader ở độ phân giải cao với bóng 4096; không dùng để dự báo FPS game hoặc thiết bị thật. Hai cửa sổ đo dùng 20 frame thực và 3 warm-up, không suy ra FPS từ thời gian gọi render.

Dữ liệu gốc: `renders/stage-0.1a/before/validation.json`, `after/validation.json`; bảng máy đọc: `performance-comparison.json`.
