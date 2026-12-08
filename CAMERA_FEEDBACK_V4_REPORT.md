# Camera Feedback V4 — camera chuyển vùng và xác suất cá

## Phạm vi

Sửa chuyển vùng toàn cảnh, đồng bộ thời gian realtime, chọn camera cho cá lớn/hiếm và cấu hình tỷ lệ theo loài/khu vực. Không thay shot profile, pitch/yaw/FOV, spring, safe area, model cá/cần, map 60 người, điểm gốc, XP hay luật khóa một cá lớn toàn phòng. Các báo cáo V2/V3 trước đó là kết quả lịch sử.

## Nguyên nhân và bản sửa

- Đồng hồ overview từng chỉ chạy khi zoom, target và FOV đều đạt ngưỡng “settled” rất chặt. Adaptive framing thay đổi liên tục khiến lượt đổi vùng có thể không bao giờ đến hạn. Đồng hồ nay luôn chạy trong AUTO overview; chỉ việc thực thi lượt chuyển vùng mới chờ chuyến trước hoàn tất.
- Điều kiện di chuyển ít nhất 16 units lớn hơn phạm vi bến thực tế sau khi trừ mép đường đi, đặc biệt ở 6–12 người. Nay dùng khoảng cách tối thiểu thích nghi với vùng có người và đi đến đúng Z của một người được chọn công bằng/ngẫu nhiên.
- River path tăng từ 0,9 lên 1,3 units/giây; giảm vùng quay đầu, giữ tốc độ tiếp cận tối thiểu cao hơn, đảo hướng mềm trước mép. Không còn chờ vận tốc gần bằng 0 quá lâu.
- Chuyến toàn cảnh ngẫu nhiên sau 8–14 giây **overview hoạt động**, không đòi camera settle về lens. Điểm đến đứng yên trong thời gian camera tiếp cận; sau khi đến nghỉ 0,5 giây rồi tiếp tục dạo sông. Không tăng zoom/FOV. WideView giữ khoảng cách camera–look-at thực tế, không chỉ giữ biến distance.
- Rời cảnh sự kiện có thể đi thẳng sang cá nhỏ hợp lệ khác hoặc overview ở vùng khác như cơ chế hiện có. Manual/Follow/Overview Lock không bị AUTO giành quyền. Khi trở lại AUTO không bị trạng thái chuyến cũ làm đứng path.
- Harness trước đây bỏ toàn bộ thời gian trên 50 ms/frame: ở 1 FPS game chỉ chạy 0,05 giây mỗi giây thật. RealtimeClock nay tích lũy thời gian, chạy fixed-step 60 Hz, tối đa 1 giây catch-up mỗi frame. Offline deterministic step giữ nguyên. Restart/resume xóa phần dư của clock.

## Cá thất bại và camera

`isFeaturedFish = isBigFish(size >= 1.9) || rarity >= Hiếm`. Cá thường nhỏ/vừa luôn SUCCESS; cá hiếm nhỏ vẫn có rủi ro vì kích thước và độ hiếm độc lập. Bảng rủi ro của cần chỉ áp dụng một lần cho nhóm lớn/hiếm.

Không phát yêu cầu camera mới ở phase missed, line_break, escape hoặc recovery. Cảnh cá lớn/hiếm được chọn từ lúc bite và theo cùng cycle qua thất bại/phục hồi; không có một shot hụt cá riêng. Queue chỉ nhận cycle còn bite/đầu fight, loại lượt đã sang thất bại hoặc quá hạn. Cá nhỏ thông thường chỉ qua scheduler ngẫu nhiên hiện có. Cá lớn giữ ưu tiên cao nhất; cá hiếm có cooldown 26 giây để không spam. Một sự kiện cá lớn có thể ngắt cảnh hiếm. Không tự động IDLE_TOUR.

## Cấu hình tỷ lệ

Cài đặt phòng → Cấu hình câu cá:

- Trọng số 6 độ hiếm riêng cho hạ nguồn/trên thác.
- Hệ số cá lớn theo khu vực và phần trăm lượt bổ sung được phép chọn từ full pool.
- 24 loài có ID ổn định, xếp hạng C/B/A/S/SS/SSS, chỉ số hiếm riêng 1–100, trọng số trong nhóm và hệ số từng vùng.
- Preview tỷ lệ thực tế theo cần, mỗi loài và tổng nhóm; lưu/reload, validation, khôi phục mặc định. Chỉ số hiếm là nhãn, không nhân thêm vào xác suất.

Mặc định mới (trọng số trước chuẩn hóa/luck/size boost):

| Vùng | Phổ biến | Hiếm | Quý hiếm | Huyền thoại | Cổ đại | Thần thoại | × cá lớn | Full pool/lượt bổ sung |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Hạ nguồn |68|18|8|3,5|1,5|1|1|10%|
| Trên thác |40|26|18|9|4|3|1,5|65%|

Không tăng số lượt câu: bot giữ fullInterval 7 giây và lịch lượt bổ sung cũ. Trước đây hầu hết lượt bổ sung loại mọi cá lớn nên ưu thế trên thác khó cảm nhận. Nay gameplay dùng RNG để quyết định full pool cho chính lượt đó, sau khi xác định chỗ ngồi thực tế. smallOnly API vẫn lọc cá lớn tuyệt đối. Global Big Fish Lock áp dụng cho mọi pool.

Với mỗi nhóm: `baseSpecies = configuredWeight × areaMultiplier`, `boostedSpecies = baseSpecies × bigMultiplier` nếu lớn. Trọng số nhóm = trọng số khu vực × luck một lần (trừ phổ biến) × tổng boosted/tổng base. Chọn loài bằng boostedSpecies. Nhờ vậy hệ số cá lớn không bị triệt tiêu ở nhóm chỉ gồm cá lớn. Loài trọng số 0 bị loại; không random vòng lặp.

## Tỷ lệ lý thuyết full roll khi chưa khóa cá lớn

| Vùng | Cần | Cá lớn | Hiếm trở lên | Thành công |
|---|---|---:|---:|---:|
| LOWER_RIVER | bamboo | 8.182% | 32.000% | 90.893% |
| LOWER_RIVER | jade | 8.978% | 35.115% | 92.766% |
| LOWER_RIVER | cloud-dragon | 9.933% | 38.849% | 94.729% |
| LOWER_RIVER | divine-dragon | 10.982% | 42.953% | 96.940% |
| UPPER_WATERFALL | bamboo | 28.395% | 63.786% | 77.653% |
| UPPER_WATERFALL | jade | 29.803% | 66.948% | 82.886% |
| UPPER_WATERFALL | cloud-dragon | 31.337% | 70.395% | 88.065% |
| UPPER_WATERFALL | divine-dragon | 32.857% | 73.810% | 93.307% |

Các tỷ lệ là cá cắn, không bảo đảm bắt thành công. Khi có người giữ khóa cá lớn, danh sách được lọc/chuẩn hóa lại. Preview không giả vờ đây là tỷ lệ vô điều kiện của cả phiên.

## Migration

Cấu hình version 3 thêm trường mới. Chỉ nâng bảng cũ nếu đúng mặc định V2; giữ bảng do người vận hành đã sửa, ngưỡng XP, rủi ro, auto-equip và dữ liệu người chơi. Không reset localStorage. FISH giữ nguyên thứ tự index, size, điểm gốc, base weight và đối tượng RARE_FISH dùng bởi asset. Snapshot balance/outcome của cycle đang chạy bất biến.

## File

- Camera: camera-overview-path.js, camera-overview-roam.js, camera-shots.js, camera-director.js, camera-small-fish.js.
- Thời gian: realtime-clock.js, harness.js.
- Gameplay/cấu hình: fish-catalog.js, fishing-rules.js, fishing-outcomes.js, fishing-balance.js, game.js, scene.js, bot-fishing.js.
- UI: fishing-ui.js, style.css.
- Tests: camera-feedback-v4.test.js, camera-feedback-v4-browser.cjs, camera-feedback-v4-ui.cjs, camera-feedback-v4-video.cjs; cập nhật fixture/phân bố trong các test cũ, package.json.

## Kiểm thử

Đã chạy:

- `npm test`: toàn bộ suite, gồm 800.000 full rolls (100.000 × 2 vùng × 4 cần), 200.000 extra casts, clock 1/5/15/30/60/120 FPS, queue/phase/lock/rod/migration/framing và mô phỏng 10 phút cũ. Không xóa bài test. Fixture camera cá nhỏ được chỉ rõ là cá phổ biến; các bài thất bại dùng cá hiếm thay cho cá thường.
- `npm run build`: thành công. Vite vẫn cảnh báo bundle trên 500 KB, không phải lỗi build.
- Browser core: join/catch/gift, lên/xuống thác, sổ tay, settings/cinema, reload/mobile; không page errors.
- Browser framing: 390×844, cả hai bờ và nhiều người mới liên tiếp.
- Browser cinematic: 390×844/1 người, 1440×900/12 người, 1080×1920/24 người, HUD và Cinema; giằng co/khoe cá, spam quà, Manual và mutex hai lượt lớn. Chủ thể bắt buộc ngoài safe area = 0.
- Browser variety: 60 người, 10 lượt chuyển vùng trong 100 giây; khoảng cách thực tế giữ sai lệch tối đa 1,42e−14; đi trực tiếp người 5 → 45 không qua overview, sau đó trở về vùng người 17. Manual và Overview Lock dừng lịch random đúng yêu cầu.

Kết quả xác suất và mô phỏng là logic fixed-step, không phải 30 phút render thời gian thật.


### 30 phút / 60 người, lịch câu production

- 2153 lượt bắt đầu: 2012 thành công (93.45%), 77 hụt (3.58%), 64 đứt (2.97%).
- 67 cá lớn, 736 Hiếm trở lên (bao gồm cá lớn hiếm), 9 thần thoại. Chu kỳ cá lớn đồng thời tối đa: **1**.
- Director: overview 544.17 giây (30.23%), 78 cảnh cá thường, 60 cảnh hiếm, 67 cảnh lớn; 9.83 đổi shot/phút, 57 người xuất hiện. Không áp đặt tỷ lệ overview cứng trong phiên nhiều sự kiện hiếm/lớn.
- XP trung bình 119.97/người/phút; median 2985; min 2310; max 25645. Trên thác 180 lượt/42.525 XP; hạ nguồn 1.973 lượt/173.425 XP. Chênh lệch thu nhập trên một lượt rõ rệt, cần tiếp tục theo dõi qua phiên LIVE thật; chưa thay điểm/XP/ngưỡng cần.

### Thử riêng lượt bổ sung không có khóa

100.000 lượt mỗi vùng, Cần Trúc, hủy cycle giữa các lượt để đo xác suất không bị mutex che lấp: hạ nguồn 845 cá lớn (0,845%) và 28.169 Hiếm+; trên thác 18.442 cá lớn (18,442%) và 59.628 Hiếm+. Đây không phải tỷ lệ vô điều kiện của phòng 60 người đang giữ khóa.

### Giới hạn

Fixed-step catch-up giới hạn một giây/frame để không chạy bù cả phút khi quay lại tab. Máy render dưới 1 FPS vẫn có thể chậm; bản sửa không tuyên bố tăng FPS hoặc bảo đảm hiệu năng điện thoại. Một lượt đo realtime khi chạy đồng thời bốn Chromium software-renderer không đạt mức 8 giây mô phỏng/20 giây thật; được tách ra chạy riêng để tránh coi tranh chấp tài nguyên máy QA là lỗi ngẫu nhiên của director. Kết quả chạy riêng được lưu trong JSON browser cuối.


### Browser Feedback V4 bản build cuối

12 và 60 người, Cinema 540×960: mỗi phòng thực hiện 6 lượt wide visit trong 72 giây kiểm tra, lần lượt tới 6 người khác nhau. Biên Z nhìn thấy di chuyển 31,68 / 154,02 units; quãng đường path thường 89,03 / 94,01 units (không tính chuyến chuyển vùng). 3.805 mẫu/phòng đều giữ camera range thực tế với sai số tối đa 1,42e−14, FOV 28, không tạo character shot; khi đã đến nơi, chủ thể cần giữ đều nằm trong safe area. Không page errors.

Đo realtime chạy riêng: 20 giây thật → 19,70 giây mô phỏng và 2 lượt đổi vùng mới. Đây là kiểm tra sửa clock, không phải benchmark FPS. Cũng đã kiểm tra rare bite → missed trong cùng shot, rare bite → line_break được bảo vệ, cá thường không thất bại dưới fixture rủi ro 100%, chọn ngẫu nhiên giữa hai người câu cá thường, Manual giữ quyền, 24 dòng cấu hình, preview, save và reload.

### Minh chứng

- [Kết quả browser cuối](reports/camera-feedback-v4-browser.json)
- [Chuyển cảnh cũ vẫn hoạt động](reports/camera-feedback-v4-variety-browser.json)
- [Cinematic ba kích thước](reports/camera-feedback-v4-cinematic-browser.json)
- [Xác suất 800.000 lượt](reports/camera-feedback-v4-probability.json)
- [30 phút / 60 người](reports/camera-feedback-v4-simulation-30m.json)
- [Lượt bổ sung từng vùng](reports/camera-feedback-v4-normal-casts.json)
- [npm test](reports/camera-feedback-v4-unit-tests.txt) · [build](reports/camera-feedback-v4-build.txt)
- [Toàn cảnh 12 người](reports/camera-feedback-v4-overview-12-visit-2.jpg) · [60 người ở vùng khác](reports/camera-feedback-v4-overview-60-visit-2.jpg)
- [Cấu hình từng loài](reports/camera-feedback-v4-species-settings.jpg)
- [Cá hiếm hụt trong cùng shot](reports/camera-feedback-v4-rare-bite-missed-same-shot.jpg) · [Đứt dây](reports/camera-feedback-v4-rare-fight-and-break.jpg)

Đã trực tiếp xem các ảnh overview, settings và showcase. Đã xem lại chuỗi khung hình của video 8 giây/64 frame: camera chuyển từ vùng hạ lưu lên nhóm người gần thác bằng pan, không phóng to; không thấy teleport/khung trống, giữ hai bờ và nhân vật đọc được. Đây là capture deterministic 8 FPS, không phải số FPS gameplay trên thiết bị. [Video](reports/camera-feedback-v4-wide-pan.mp4) · [Chuỗi ảnh review](reports/camera-feedback-v4-video-review.jpg) · [Thông số](reports/camera-feedback-v4-video.json).
