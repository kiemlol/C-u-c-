# Sông Mơ — hoạt ảnh giằng co cá lớn

## Chuyển động theo sprite sheet

Tham khảo cách chuyển trọng tâm, nâng cần, gập gối và kéo cá về gần trong ảnh. Giữ nhân vật giấy 2D hiện tại.

- Cá chạy ra xa: thân nghiêng về phía nước, tay hạ/nhường cần, dây căng.
- Người kéo lại: ngả thân ra sau, nâng cần, gập gối giữ thế; cá tiến gần bờ.
- Hai lượt giằng co nối liền với nâng cá lên/khoe cá, sau đó hạ cần về đúng góc chờ.
- Hai tay bám hai điểm trên cán bằng IK. Bàn chân có khớp riêng để giữ đế ngang và vị trí chân khi gập gối.
- Cần uốn về phía nước nhất quán ở cả bốn cấp. Dây nối đầu cần thật, kể cả khi cong; độ võng giảm khi chịu lực.

## Một nguồn điều khiển chung

`fishing-tug.js` quản lý nhịp theo tuổi cycle. Vị trí cá theo khoảng cách ngang từ người câu, với hướng lệch trái/phải nhỏ. Dấu vận tốc khoảng cách điều khiển tư thế: khoảng cách tăng → nghiêng tới; khoảng cách giảm → kéo/ngả sau. Thân, tay, cần, độ cong và dây dùng cùng pose, không chạy các vòng sin độc lập.

Các mốc fight mặc định: 1,00 / 1,90 / 3,00 / 3,65 / 4,50 giây; khoảng cách tương ứng 3,403 / 4,85 / 3,25 / 4,20 / 2,80 world units. Hoist tiếp tục từ vị trí cuối này đến điểm khoe cá cũ. Ngả sau tối đa khoảng 16,6°, nghiêng tới khoảng 12°. Các hệ số nằm trong `BIG_FISH_TUG_CONFIG` và `bigFishMotion()`.

Áp dụng theo `isBigFish(size >= 1.9)`. Cá thường nhỏ/vừa giữ nguyên đường hoạt ảnh cũ. Độ dài cycle 9 giây, outcome/award timing, xác suất, điểm/XP, Global Big Fish Lock, camera và map không thay đổi. Hoạt ảnh không dùng gameplay RNG. Hụt/đứt dây nhả lực và phục hồi qua phase hiện có.

## File

- `fishing-tug.js`: timeline dùng chung và các thông số pose.
- `fishing-cycle.js`: gắn track vào cycle cá lớn, giữ phase/outcome cũ.
- `angler.js`: ngả thân, gập gối, khớp chân, tay/cần theo pose.
- `river-life.js`: độ cong/độ căng dây và pose debug.
- `rod-assets.js`: thống nhất chiều uốn của các cần nâng cấp với Cần Trúc.
- `tests/big-fish-tug.test.js`, `tests/big-fish-tug-browser.cjs`, `tests/big-fish-tug-1080.cjs`, `package.json`.

## Kiểm thử

Đã chạy `npm test` và `npm run build`. Unit test mới kiểm tra dấu vận tốc cá so với hướng ngả, tính liên tục qua các mốc, bốn cần ở cả hai bờ, chân bám mặt đất, hai grip, chiều uốn, phục hồi thất bại và đường cá nhỏ giữ nguyên. Suite cũ về outcome, XP, lock, camera, lưu trữ và xác suất vẫn qua.

Browser test chạy 540×960 ở bờ trái và 390×844 ở bờ phải, mỗi lượt đủ 72 mẫu / 9 giây. Kiểm tra đầu cần/dây, tay/cán, miệng/mồi, hướng đầu/thân theo lực, shot cá lớn, khóa và góc cần cuối cycle. Video capture deterministic ở 8 FPS, không phải benchmark FPS thiết bị. Đã xem lại ảnh các nhịp nghiêng tới/ngả sau và chuỗi khung hình.

Kết quả thực tế: ngả thân từ −0,207 đến +0,287 rad; fight range trong các mẫu từ 2,882 đến 4,847 units. Sai lệch đầu cần/dây nhỏ hơn 1e−5 units; tay/grip nhỏ hơn 1e−6; miệng/mồi 0,02 (độ lệch mồi thiết kế). Bước góc cần ở mẫu cuối trở về idle chỉ 0,0154 rad trở xuống. Cả hai viewport không page errors.

Kiểm tra thêm 1080×1920: cả bốn loại cần, hai bờ, cá Phượng Ngư lớn, phase kéo/khoe, khớp dây/đầu cần và khóa cá lớn. Tất cả cảnh khoe có `outside = 0`; mỗi lượt xong đều giải phóng khóa. Khi nâng/khoe, grip dịch nhẹ về phía nước để họa tiết cần tránh lấn mắt nhân vật. Không đo FPS điện thoại thật. Một số khoảnh khắc cá lặn không thấy model theo cơ chế hiện có; ảnh tham khảo được dùng cho nhịp lực/tư thế, không dán ảnh vào game.

- [Sprite sheet đã quay trong game](reports/big-fish-tug-sprites.jpg)
- [Video 9 giây](reports/big-fish-tug.mp4)
- [Nghiêng tới](reports/big-fish-tug-forward.jpg) · [Ngả sau](reports/big-fish-tug-back.jpg)
- [1080×1920 — Thần Long](reports/big-fish-tug-1080-divine-dragon.jpg)
- [Số đo hai bờ](reports/big-fish-tug-summary.json) · [Chi tiết browser](reports/big-fish-tug-browser.json) · [Bốn cần 1080](reports/big-fish-tug-1080.json)
- [npm test](reports/big-fish-tug-tests.txt) · [Build](reports/big-fish-tug-build.txt)
