# Enchanted Jade Valley — Map Redesign V2, Stage 0

Đây là phân đoạn prototype nghệ thuật độc lập, không phải map đã tích hợp hoặc bản thay thế của Sông Mơ.

## Cách đọc ba tham chiếu

- Ảnh 1 là hiện trạng cần rời bỏ: khoảng đất rộng, cây như standee rải đều, sắc ngả vàng và nhiễu sợi giấy lớn. Không lấy silhouette, bố trí props hay công thức tạo đất của map này làm nền cho prototype.
- Ảnh 2 đặt tiêu chuẩn chế tác: giấy có mép cắt, nếp gấp và độ cong; lớp trước sau đổ bóng thật; cánh hoa, nhánh cây và mây là các bộ phận được ghép, không phải texture của một khối đặc.
- Ảnh 3 dẫn hướng màu và bố cục: trục sông chữ S, các vai đồi ôm dòng chảy, xanh ngọc sáng đối với núi xanh lam đậm, những lớp núi sáng dần, mây kem và hồng đào vừa đủ. Chỉ lấy ngôn ngữ thị giác, không sao chép toàn cảnh hoặc đưa ảnh tham chiếu vào texture.

Các mã màu bên dưới được chọn qua quan sát ảnh tham chiếu; không tuyên bố đã lấy mẫu màu trực tiếp từ file gốc.

## Concept tổng thể

**Khe Ngọc — hồ tĩnh, thác mở, vườn đào ôm dòng sông.**

Trục mắt đi từ các dải giấy xanh đậm ở hai góc tiền cảnh, theo sông uốn qua bờ xanh sáng và vườn đào, đến thác trắng ngọc giữa hai vai vách lam xám. Hồ thượng lưu nằm lùi phía sau miệng thác; núi giấy và mây cuộn nâng tầm nhìn lên cao. Hai bờ có nhịp cao thấp bất đối xứng, không có hàng cây lặp đều.

- Tiền cảnh: dải giấy uốn lồng, bụi lá gấp và hoa gần camera; màu đậm hơn, mép cắt rõ.
- Trung cảnh: dòng sông, địa hình contour nối tiếp, một cụm đào lớn phía trái cân bằng cụm nhỏ phía phải; thông giấy tán tầng tạo chiều cao.
- Điểm nhấn: thác màu kem/xanh nhạt, hai khối vách bằng lá giấy uốn, hồ xanh ngọc phía trên.
- Hậu cảnh: ba cự ly núi bằng tấm giấy gấp sống núi, mũ sáng được ghép riêng; mây kem xếp thân và cung cuộn.

Sơ đồ định hướng từ xa đến gần:

```text
               MÂY KEM UỐN / CÁC LỚP NÚI XANH LAM
                     HỒ THƯỢNG LƯU XANH NGỌC
                 VÁCH GIẤY   THÁC   VÁCH GIẤY
                       ╲      │      ╱
               ĐỒI / THÔNG    ╰╮     ĐỒI
                  VƯỜN ĐÀO     ╰╮
                            ╭──╯    CỤM ĐÀO NHỎ
              DẢI GIẤY     ╰╮          DẢI GIẤY
                              TIỀN CẢNH
```

Đây là định hướng hình ảnh. Chưa xác định lại tọa độ chỗ câu, tuyến đi, kích thước map gameplay hoặc cơ chế chuyển bến.

## Bảng màu

| Vai trò | Màu chính |
| --- | --- |
| Chiều sâu / tiền cảnh | `#104c58`, `#124c54`, `#216a7d` |
| Sông / hồ | `#20939e`, `#48bebc`, `#65d0c5`, `#9de0cf` |
| Thực vật / đồi | `#225c56`, `#518c63`, `#8eb675`, `#bcd48d` |
| Núi xa / vách | `#408b99`, `#73b5b5`, `#a7d0c4`, `#b0c9b8` |
| Giấy sáng / mây | `#f4f1df`, `#dce8d9` |
| Điểm nhấn | `#edacae`, `#f2c5be`, `#e5c77f`, `#785e52` |

Ánh sáng trắng ngà, fill lạnh nhẹ và bóng màu cảnh. Không dùng grade sepia hoặc overlay nhiễu. Sợi giấy của Papercraft đặt ở mức rất nhỏ, giữ màu nhuộm và cấu trúc hình học là tín hiệu chính.

## Từ kỹ thuật sang hình thức

| Thành phần | Cách chế tác thể hiện trên prototype |
| --- | --- |
| Bờ và đồi | Tấm contour có độ dày, đường cắt bất đối xứng và đỉnh lệch; lớp giấy nối theo dòng sông, nền nối bên dưới |
| Núi | Tấm profile mỏng có các nếp gấp, sống núi tiến ra trước; mũ sáng bằng tấm ghép riêng |
| Vách | Lamella uốn đứng, cạnh cắt tối, mặt có phương nếp và độ sâu khác nhau |
| Nước | Lớp giấy xanh ngọc và dải sáng mảnh theo đường cong; chưa có hoạt ảnh |
| Thác | Những dải liên tục cuộn qua miệng hồ, rơi xuống và mở ở chân; bọt là giấy cong xếp lớp |
| Cây | Nhánh bằng hai lá giấy ghép chéo, lá có đường gấp và mép cong; tán thông chia tầng |
| Hoa | Năm cánh cupped riêng, màu và hướng khác nhau, tâm bằng đĩa giấy mỏng |
| Mây | Silhouette tròn ghép nhiều lớp và dải cuộn có mặt trước, mặt sau, cạnh cắt |

Không dùng khối đá low-poly kín phủ texture giấy. Không dùng ảnh sinh hoặc hình tham chiếu làm background. Các tấm là geometry thực; độ dày và bóng được render trong Three.js.

## Góc duyệt

Các góc chỉ thuộc viewer prototype, không sửa camera sản phẩm:

- `overview`: toàn cảnh dọc, pitch 49°.
- `falls`: cận thác/hồ/vách.
- `botanical`: cận cây đào, cánh hoa, bờ và lá gấp.
- `craft`: góc chéo để đọc lá vách và mép ghép.
- `game`: pitch 48°, lens ngắn cạnh 28° tương ứng camera hiện tại; chỉ là góc kiểm tra nghệ thuật, chưa xác nhận tương thích framing với toàn bộ nhân vật/gameplay.

Đã render 1080×1920 cho năm góc, thêm toàn cảnh ngang 1920×1080. Các file trong `renders/` là ảnh từ prototype chạy thật, không phải concept do image generation tạo. `renders/review-board.png` ghép bố cục, thác và thực vật trên bảng duyệt.

## Kiểm tra và phạm vi

- Thư viện `vendor/lib` sao chép nguyên trạng Papercraft 0.7.0 đang tích hợp trong Sông Mơ. Không nâng phiên bản.
- Prototype có scene, lighting, camera viewer và package riêng. Không import `game.js`, localStorage, nhân vật, cá, cần, SeatManager hoặc camera của game.
- Không thay thế map đang dùng, không push hoặc publish Sites.
- Cài/chạy: `npm ci`, `npm run dev` (cổng 3004); build: `npm run build`.
- Render lại: `node capture.cjs` với Chromium ở `/usr/bin/chromium`.
- Thông tin kiểm tra browser nằm ở `renders/validation.json`.
- Build production đạt; có cảnh báo bundle JS lớn hơn 500 kB. Browser không có page/console error; toàn bộ buffer position/normal hữu hạn. Các ảnh được kiểm tra đúng kích thước đầu ra.
- Checkout `/workspace/song-mo` vẫn sạch; sáu file thư viện prototype khớp byte với `vendor/lib` trong dự án. Không chạy lại gameplay suite vì source game không thay đổi.

## Các lượt tự đánh giá bằng ảnh

1. Bản đầu: hồ quá tròn/nhạt, đồi như đĩa, núi quá nhọn, mây chỉ đọc như viền, cánh hoa chưa mở. Đã sửa silhouette, màu nước, lớp thân mây và cấu trúc hoa.
2. Bản sau: đồi dạng fan lộ nhiều khe, vách/núi có nhịp đều, hồ và thác cần nối với nền. Đã nối substrate, đổi contour đồi bất đối xứng, thêm sống/mũ núi, giảm các cung lặp và làm bọt giấy rộng hơn.
3. Bản duyệt hiện tại: đã xem toàn cảnh, cận thác, cận thực vật và góc game. Màu nước trong hơn, đường sông được làm trơn liên tục, contour có cạnh cắt và hoa đọc rõ từng cánh. Bản này bỏ bản màu texture và chỉ giữ normal giấy rất nhẹ để tránh nhiễu kéo giãn. Mật độ hay số tấm không dùng làm tiêu chí “đạt premium”.

### Tự đánh giá và giới hạn của bản duyệt

- Chất liệu: nhìn rõ cấu trúc mỏng của cánh, nhánh và dải thác, nếp gấp của vách; sắc giấy sạch hơn, không dùng hiệu ứng ngả vàng của map cũ.
- Bố cục: trục nước liên tục dẫn đến thác; mảng đào lệch trái và các cụm phải tạo nhịp bất đối xứng. Núi xa chuyển sang lam sáng, núi gần đậm hơn.
- So với ảnh 3: đã lấy được họ màu ngọc/lam và điểm hồng đào, nhưng chưa coi là khớp chất lượng tổng thể của tham chiếu. Nhịp nếp núi và vách vẫn khá đều, hồ còn tĩnh và ước lệ; cụm tán tầng còn đơn giản hơn cây trong tham chiếu.
- Đây là giới hạn nghệ thuật cần chủ dự án đánh giá ở Stage 0, không phải lý do tự chuyển sang giai đoạn xây map. Chưa đo FPS trên điện thoại, chưa tối ưu để đưa geometry prototype vào phòng 60 người.
- Chưa có hoạt ảnh nước, navigation, chỗ đứng hoặc kiểm tra nhân vật che khuất; chỉ xác nhận góc nghiêng/lens tương ứng trong viewer độc lập.

Stage 0 dừng ở bộ ảnh và prototype để chủ dự án duyệt. Chưa xây full map, gameplay, navigation, tương tác nước hay tích hợp vào Sông Mơ.
