# Fishing Gameplay V2 — Giai đoạn 1 và 2

V2 bổ sung chọn cá hai tầng theo khu vực/trang bị, ba outcome được chốt tại admission, hoạt ảnh thất bại/phục hồi, bốn cần câu, fishingXP, mở khóa và migration. Giữ nguyên 24 loài cá, model cá, điểm gốc, bảng xếp hạng/quà tặng, phòng 60 người và bản đồ. Không thêm rương, giờ vàng, tám chỗ trên thác hay thanh sức căng.

## Các file và kiến trúc

| File | Vai trò |
| --- | --- |
| `fishing-rods.js` | Catalogue bốn cần: tên, cấp, ba chỉ số, bảng rủi ro mặc định, luck, ngưỡng XP, palette/motif/tip metadata; migration và mở khóa |
| `fishing-balance.js` | Cấu hình mặc định, validation, phân phối nhóm/loài, chuẩn hóa và snapshot bất biến |
| `fishing-outcomes.js` | Odds có điều kiện, chốt outcome và thời điểm thất bại bằng gameplay RNG |
| `fishing-rules.js` | Giữ `isBigFish`; bổ sung size class, rarity độc lập và khu vực theo tọa độ ghế |
| `game.js` | Admission đồng bộ, resolve một lần, điểm/XP/stats, trang bị chờ hoàn tất, lưu schema V2 |
| `fishing-cycle.js` | Giữ hoạt ảnh thành công 9 giây; thêm missed/line_break/escape/recovery |
| `river-life.js` | Dây nối anchor thực, dây đứt ngắn bật lại, cá thoát, phục hồi, đồng bộ cycle với rig |
| `rod-assets.js` | Template/caching bốn model giấy, khớp cong, anchor tip, illustration UI |
| `angler.js` | Thay cần tại mount, giữ nhân vật; mặt bất ngờ/tiếc nuối, rung cần và hạt giấy nâng cấp |
| `fishing-ui.js` | Modal trang bị, XP và bảng cấu hình có validation |
| `scene.js`, `index.html`, `style.css` | Nối các nguồn câu vào cycle, thông báo có giới hạn, nút trang bị và cấu hình |
| `camera-director.js` | Chỉ thêm ánh xạ phase thất bại sang profile có sẵn |
| `tests/*` | Test mới và SUCCESS fixture cho các regression vốn giả định chắc chắn bắt được cá |

Không sửa camera shots/profiles, framing, spring, safe area, manual controller, moving overview, cadence hoặc `bot-fishing.js`, `world-config.js`, `rare-fish.js`, `fish-assets.js`. Camera không nhận thêm request cho từng lần hụt/đứt dây nhỏ. Shot đang quay cá lớn giữ chủ thể đến hết recovery; cá thoát chỉ đi một đoạn ngắn quanh bờ.

## Xác suất

Kích thước: nhỏ `<1`, vừa `1–<1.9`, lớn `>=1.9`. Độ hiếm dùng sáu nhóm riêng. Việc lọc khóa cá lớn chỉ dựa vào `isBigFish`, vì vậy cá thần thoại nhỏ giả lập trong test vẫn được chọn khi khóa đang giữ.

| Nhóm | Hạ nguồn | Trên thác |
| --- | ---: | ---: |
| Phổ biến | 75 | 55 |
| Hiếm | 15 | 23 |
| Quý hiếm | 6 | 12 |
| Huyền thoại | 2,5 | 6 |
| Cổ đại | 1 | 2,5 |
| Thần thoại | 0,5 | 1,5 |

Đây là phần trăm với Cần Trúc khi full roll không bị khóa. Nhóm phổ biến giữ nguyên; nhóm khác nhân luck đúng một lần, rồi chuẩn hóa. Sau khi chọn nhóm, chọn loài theo weight gốc trong nhóm. Nhóm không có loài hợp lệ bị loại trước khi chuẩn hóa. Không có vòng lặp reroll. Các loài cao cấp vẫn có xác suất dương tại hạ nguồn.

Khu vực lấy từ vị trí nhân vật đang ngồi (`y/z` của bến), không lấy từ thứ hạng. Đang đi hoặc ở giữa cầu thang thì không admission. Trong scene, provider vị trí thực được dùng cho cả API gameplay; snapshot khu vực, cần, bảng nhóm, thông số odds và loài được lưu lúc bắt đầu. Đổi hạng/cấu hình/trang bị sau đó không thay outcome đang chạy.

### Outcome

`SUCCESS = (1 − missed) × (1 − conditionalBreak)`.

Kiểm tra hụt trước, chỉ nếu đã móc trúng mới kiểm tra đứt dây. Rủi ro đứt lấy **max(rarity, size-large)**, không cộng hai mức. Outcome và thời điểm đứt dây được chốt bằng `FishingGame.random()`; không có RNG mỗi frame. Resize/cinema/camera không tiêu thụ gameplay RNG.

| Cần | Hụt phổ biến | Hụt hiếm/quý hiếm | Hụt ba nhóm cao |
| --- | ---: | ---: | ---: |
| Cần Trúc | 8% | 12% | 18% |
| Thanh Trúc | 6% | 9% | 13% |
| Long Vân | 4% | 6% | 9% |
| Thần Long | 2% | 3% | 5% |

| Nhóm đứt dây có điều kiện | Trúc | Thanh Trúc | Long Vân | Thần Long |
| --- | ---: | ---: | ---: | ---: |
| Phổ biến | 2 | 1,5 | 1 | 0,5 |
| Hiếm | 8 | 5 | 3 | 1,5 |
| Quý hiếm | 15 | 10 | 6 | 3 |
| Cá lớn | 30 | 20 | 12 | 6 |
| Huyền thoại | 40 | 28 | 18 | 9 |
| Cổ đại | 50 | 35 | 23 | 12 |
| Thần thoại | 65 | 48 | 30 | 18 |

Ví dụ Cần Trúc gặp thần thoại: 18% hụt, 65% đứt **trong số đã móc trúng**, success 28,7%. Thần Long vẫn có 5% hụt, 18% đứt có điều kiện, success 77,9% đối với thần thoại.

## Vòng đời và khóa cá lớn

- Thành công: `bite → fight → hoist → display → recast → idle`, giữ 9 giây. Nhận thưởng ở 7,7 giây sau display, khóa giữ đến kết thúc recast.
- Hụt: `bite → missed → recovery → idle`, 2,8 giây. Phao chìm/giật, nhấc cần trống, mặt bất ngờ rồi tiếc nuối.
- Đứt: `bite → fight → line_break → escape → recovery → idle`. Thời điểm đứt lấy trước trong `[1.7,4.3)` giây, trước hoist thành công; phục hồi hoàn tất sau thêm 2,2 giây. Dây chính tách khỏi cá, còn đoạn dây ngắn bật lại từ đầu cần, cá chạy xuống nước, có splash và phục hồi phao/lưỡi/dây.

Cycle giữ `id/ownerId/spec/at` cũ cùng `playerId`, `startedAt`, `rodSnapshot`, `zoneSnapshot`, `probabilitySnapshot`, `outcome`, `failureAt` (offset từ lúc bắt đầu), `phase`, `elapsed`, `duration`, `resolveAt`, `awarded`, `resolved`, `completed`, `cancelled`. `outcome` chỉ đọc; các snapshot được deep-freeze. `balanceSnapshot` giữ cả ngưỡng XP/auto-equip của lượt đang chạy; cấu hình tiến độ mới được áp dụng sau khi lượt hoàn tất, chuẩn bị cho lượt sau.

`updateFishing()` dùng simulation time, gate đúng một lần và xử lý được dt nhảy qua nhiều phase. `landFish()` từ chối nếu thiếu đúng cycle/spec/outcome thành công, chưa đến mốc nhận thưởng, đã resolve/award hoặc đã hủy. `catch()` hiện trả về cycle được khởi tạo, **không còn là API cộng cá tức thời**. API LIVE chuẩn hóa `songMo.event({type:'catch',playerId})` giữ nguyên và đi qua rig/cycle chung.

Admission và đặt owner/cycle lock nằm trong gameplay, đồng bộ trước khi quay lại caller. Khi đang khóa, full/small-only rolls khác tiếp tục chọn từ loài hợp lệ. Khi hụt/đứt, khóa vẫn giữ đến hết recovery. Cancel, người chơi biến mất, orphan rig và restart giải phóng hợp lệ; không có timer giải phóng khóa. Không cộng điểm/XP/sổ tay cho thất bại; không trừ điểm hay bắt mua lại dây/cần.

## Trang bị và tiến độ

| ID | Tên | Cấp | Sức chịu lực | Độ nhạy | May mắn | Luck | XP |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| bamboo | Cần Trúc | 1 | 30 | 35 | 20 | 1,00 | 0 |
| jade | Thanh Trúc | 2 | 50 | 55 | 40 | 1,15 | 1.500 |
| cloud-dragon | Long Vân | 3 | 75 | 80 | 65 | 1,35 | 6.000 |
| divine-dragon | Thần Long | 4 | 95 | 95 | 90 | 1,60 | 20.000 |

Các chỉ số hiển thị diễn giải bảng xác suất, không nhân sức chịu lực/độ nhạy lần nữa. FishingXP bằng đúng điểm gốc cá câu thành công; quà và cộng điểm khác không cho XP. XP là tích lũy, không tiêu. Một lượt vượt nhiều ngưỡng mở đầy đủ các cấp. Tự trang bị cấp tốt nhất sau khi cycle kết thúc; lựa chọn cần thủ công trong lúc câu được xếp chờ, không thay model/snapshot giữa cycle. Không cho chọn cần chưa sở hữu, không mất cần khi tụt hạng.

### Model

- Trúc giữ silhouette và lớp in cũ ở tư thế nghỉ. Lưới giấy được chia nhỏ để cong nhẹ theo lực; buffer biến dạng riêng được tạo khi cần, không làm cong các bản sao khác.
- Thanh Trúc có thân xanh ngọc, cổ gia cố bạc, tay quấn và các khoen giấy nổi.
- Long Vân có thân lam đậm, bạc/vàng nhạt, mảng sóng/mây xếp lớp, đầu cần riêng và grip gia cố.
- Thần Long có thân đỏ trầm/than, viền vàng, phù điêu đầu rồng, đường vảy vàng và đuôi trang trí.

Các model có cùng tỷ lệ chibi, chiều dài khoảng 3 world units; không kéo dài camera. Tất cả có `rodTip` anchor thật gắn vào phần cong. Dây lấy world-space từ anchor sau animation, không giả định một tọa độ cố định cho mọi cần. Thay cần chỉ thay mount, giữ thân/đầu/chi/animation nhân vật. Template, material và geometry nghỉ dùng chung; pose khớp/buffer cong độc lập. Hạt giấy nâng cấp ngắn, không phát sáng neon và không yêu cầu camera.

## Lưu trữ và migration

Giữ key `songmo-v1`, thêm `schemaVersion:2`, `fishingBalance`, `rngSeed` và các trường người chơi `rodId`, `unlockedRods`, `fishingXP`, `fishingStats`; có thể giữ `pendingRodId` để hoàn tất lựa chọn trang bị sau reload. Không serialize active cycles hoặc coi lượt đang bite/fight là cá đã bắt.

Dữ liệu cũ được kiểm tra các catch index hợp lệ và dựng XP bằng tổng điểm gốc của lịch sử cá, không dùng tổng điểm xếp hạng. Khởi tạo counters từ lịch sử nếu thiếu. Mở khóa các cấp đủ điều kiện. Dữ liệu đã có XP/stats hợp lệ được giữ, nên migration lặp lại không cộng trùng. Reload trong recast sau award giữ đúng một phần thưởng và trang bị đã mở; reload trước award không tạo cá/XP. Lượt bắt đầu thật lưu attempt/RNG ngay; lượt bị từ chối vì đi/bận không tăng counter hoặc lấy RNG.

`rareFishCaught` đếm tất cả nhóm khác phổ biến (kể cả Hiếm), độc lập với `bigFishCaught`. Các counters cập nhật đúng một lần cho outcome đã resolve; lượt bị hủy trước resolve có attempt nhưng không tự biến thành missed/broken.

## UI và cấu hình

Nút Bộ cần câu mở modal nhỏ có bốn illustration riêng, cấp, ba chỉ số, luck, ngưỡng, trạng thái sở hữu/đang dùng/chờ đổi. XP cũng xuất hiện trong hồ sơ; không gắn thêm biểu tượng lên 60 name tags.

Cài đặt phòng → Cấu hình câu cá cho phép sửa hai bảng nhóm, luck, missed/break từng cần, ngưỡng XP, tự trang bị và khôi phục mặc định. Validation chặn NaN/Infinity, xác suất ngoài 0–100, tổng trọng số 0, không còn nhóm nhỏ hợp lệ lúc khóa, luck không dương và ngưỡng XP không tăng. Lưu cấu hình nguyên tử; cycle cũ giữ snapshot. Bật cinema đóng modal, các nút/thiết lập biến mất khỏi khung LIVE sạch.

## Kiểm chứng

### 800.000 full rolls — không áp khóa

Mỗi tổ hợp dùng 100.000 lượt và seed cố định. Kiểm tra phân bố với sai số 6 sigma; xác suất loài rất thấp được kiểm tra bằng bucket có trọng số dương, không ép phải xuất hiện một số lượng tùy tiện. Kiểm tra conditional break riêng 100.000 lượt thần thoại, các bảng mặc định, luck đúng một lần, synthetic small-mythic dưới lock và validation đều đã chạy qua.

| Khu vực | Cần | Không phổ biến % | Cá lớn % | Success lý thuyết % | Success quan sát % | XP kỳ vọng/full roll |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| LOWER_RIVER | bamboo | 25.00 | 5.64 | 85.82 | 85.77 | 83.94 |
| LOWER_RIVER | jade | 27.71 | 6.25 | 89.20 | 89.22 | 97.82 |
| LOWER_RIVER | cloud-dragon | 31.03 | 7.00 | 92.57 | 92.52 | 113.90 |
| LOWER_RIVER | divine-dragon | 34.78 | 7.84 | 96.03 | 95.99 | 131.95 |
| UPPER_WATERFALL | bamboo | 45.00 | 13.27 | 81.16 | 81.22 | 118.56 |
| UPPER_WATERFALL | jade | 48.48 | 14.30 | 85.69 | 85.69 | 146.07 |
| UPPER_WATERFALL | cloud-dragon | 52.48 | 15.48 | 90.15 | 89.90 | 176.49 |
| UPPER_WATERFALL | divine-dragon | 56.69 | 16.72 | 94.66 | 94.69 | 208.40 |

Chi tiết sáu nhóm lý thuyết/quan sát: [probability.json](reports/fishing-v2-probability.json). Đây là full rolls độc lập; room lock và small-only rolls có phân bố đã lọc khác.

### Vòng đời và trang bị

`fishing-lifecycle.test.js` chạy SUCCESS/MISSED/LINE_BREAK cho cá nhỏ, lớn, thần thoại, anchor thật qua từng fixed step, đoạn dây đứt, phục hồi, không thưởng hai lần với dt lớn, cancel/restart/xóa người, phase camera, snapshot khu vực thực và đổi cấu hình. So sánh cùng 40 lượt ở 20 và 144 FPS cho cùng RNG, outcome, điểm, XP và dữ liệu lưu.

`fishing-rods.test.js` kiểm tra đúng các ngưỡng 1.500/6.000/20.000, vượt nhiều ngưỡng, hoãn đổi cần, lựa chọn thủ công, bật auto, quà không XP, giữ cần khi tụt hạng, migration idempotent, lưu giữa cycle và bốn model/anchor độc lập. Outlines của model được kiểm tra không tự cắt.

Các test cũ vẫn giữ các assertion thành công/camera/điểm/khóa. Fixture riêng trong `tests/` đặt missed/break bằng 0 để tái hiện SUCCESS cho regression cũ; production không có API force-success hay grant-reward. Các test weighted một tầng cũ được cập nhật sang hai tầng và kiểm chứng phân bố trong suite mới. Không xóa test hoặc thay bảng gameplay để test pass.

### Mô phỏng 30 phút — 60 người

Dùng admission, gameplay RNG, scheduler, vị trí ghế và tuyến di chuyển cầu thang; tick 1/60 giây, không render. Sau 1.800 giây cho các cycle đang chạy resolve tự nhiên (tối đa thêm 9 giây). Không dùng SUCCESS fixture.

- 2107 lượt bắt đầu hợp lệ; thành công 1876 (89.04%), hụt 171 (8.12%), đứt 60 (2.85%).
- Cá lớn xuất hiện 24, câu thành công 15; không phổ biến xuất hiện 543, thần thoại xuất hiện 1.
- Chu kỳ lớn đồng thời tối đa: **1**.
- XP trung bình 93.92/người/phút; median sau phiên 2640, min 1625, max 14440.

| Cần snapshot | Attempts | Thành công | Hụt | Đứt | XP |
| --- | ---: | ---: | ---: | ---: | ---: |
| bamboo | 1276 | 1119 | 125 | 32 | 94225 |
| jade | 783 | 711 | 45 | 27 | 66410 |
| cloud-dragon | 48 | 46 | 1 | 1 | 8415 |
| divine-dragon | 0 | 0 | 0 | 0 | 0 |

| Khu vực snapshot | Attempts | Thành công | Tỷ lệ thành công | XP |
| --- | ---: | ---: | ---: | ---: |
| LOWER_RIVER | 1965 | 1746 | 88.85% | 152425 |
| UPPER_WATERFALL | 142 | 130 | 91.55% | 16625 |

| Mở khóa | Người đạt | Trung bình phút của người đạt | Sớm nhất phút |
| --- | ---: | ---: | ---: |
| jade | 60 | 18.05 | 6.14 |
| cloud-dragon | 1 | 17.88 | 17.88 |
| divine-dragon | 0 | Chưa quan sát | Chưa quan sát |

Chưa có người đạt Thần Long trong 30 phút; không suy diễn thời gian trung bình từ mẫu trống. Tỷ lệ theo khu vực trong phiên là số quan sát, có lẫn khác biệt trang bị và lock, không thay thế kiểm thử xác suất độc lập. Nhân vật thử ID 59 có lịch tự câu 15 giây riêng: 100 attempts, 14.440 XP; các bot thông thường khoảng 34 attempts. Vì vậy không gán toàn bộ chênh lệch XP cho loại cần. [JSON đầy đủ](reports/fishing-v2-simulation-30m.json).


### Browser và hình ảnh thực tế

Đã qua cả 11 suite regression: core UI, characters, river, room, framing, cinematic (390×844 / 1440×900 / 1080×1920), overview V3 (1/6/12/24/60 người), camera-feedback (24/60), camera-variety, phiên scene 600 giây và 12 cá quý hiếm. Lần đầu camera-feedback lỗi ở wrapper thống kê đọc `spec.size` khi spec đầu vào là null; đã sửa wrapper truyền tiếp context và đọc `cycle.spec`, rồi chạy lại đầy đủ cả hai cohort. Không nới assertion hoặc sửa camera để qua test. [Kết quả và retry](reports/fishing-v2-browser-regression.json) · [Log](reports/fishing-v2-browser-regression.txt).

Các suite mới đã kiểm tra trực tiếp production WebGL: bốn cần trên tay, đoạn dây/tip và grip (sai lệch dưới 0,0001 world unit), SUCCESS/MISSED/LINE_BREAK, cá lớn/cá thần thoại thoát, giữ camera cá lớn qua recovery, phao/dây/lưỡi phục hồi, XP mở khóa và đổi model sau cycle, lưu/reload, validation cấu hình và điện thoại không tràn ngang. Extra suite chạy phòng 60 người ở hai bờ và trên thác. Không có page error trong các kết quả cuối.

- [12fps video hụt/đứt/phục hồi](reports/fishing-v2-gameplay.mp4): 8,75 giây, hai fixture outcome, render production ở 540×960 theo fixed clock; không phải đo FPS phần cứng.
- [Video QA bốn cần và các tình huống](reports/fishing-v2-equipment-qa.mp4): trích từ recording Playwright; có các đoạn dừng để chạy assertion/chụp ảnh. Canvas chính 1080×1920, video thu nhỏ để chia sẻ.
- [Bốn cần đặt cạnh nhau](reports/fishing-v2-four-rods.jpg)
- Trên tay: [Trúc](reports/fishing-v2-rod-bamboo.jpg) · [Thanh Trúc](reports/fishing-v2-rod-jade.jpg) · [Long Vân](reports/fishing-v2-rod-cloud-dragon.jpg) · [Thần Long](reports/fishing-v2-rod-divine-dragon.jpg)
- [Hụt cá lớn](reports/fishing-v2-missed-big.jpg) · [Đứt dây](reports/fishing-v2-line_break-big.jpg) · [Cá thoát](reports/fishing-v2-line_break-big-escape.jpg) · [Phục hồi](reports/fishing-v2-line_break-big-recovery.jpg)
- [Bờ trái](reports/fishing-v2-failure-left.jpg) · [Bờ phải](reports/fishing-v2-failure-right.jpg) · [Trên thác](reports/fishing-v2-failure-upper.jpg)
- [Hiệu ứng mở khóa Thanh Trúc](reports/fishing-v2-upgrade-detail.jpg) · [Kiểm tra cuối](reports/fishing-v2-final-checks.txt)
- [Trang bị trên điện thoại](reports/fishing-v2-equipment-mobile.jpg) · [Cấu hình/validation trên điện thoại](reports/fishing-v2-balance-mobile.jpg)
- [Kết quả browser mới](reports/fishing-v2-browser.json) · [Extra 60 người](reports/fishing-v2-extra-browser.json) · [Các phase trong video](reports/fishing-v2-video.json)

Đã xem ảnh đầy đủ các model, ảnh showcase/failure/gear UI và contact sheet lấy từ video thực tế. Cần nằm trong tay, dây bắt đầu ở anchor đầu cần, dây đứt còn đoạn ngắn bật lại, cá tách khỏi hook và phục hồi đầy đủ. Không thêm góc quay mới để làm đẹp fixture.

`npm test` và `npm run build` đều thành công: [unit/mô phỏng](reports/fishing-v2-unit-tests.txt) · [build](reports/fishing-v2-build.txt). Build còn advisory chunk lớn đã ghi trong phần giới hạn.

### Hiệu năng 60 người, bốn model

Đo live requestAnimationFrame trên cùng một trang 60 người, 60 chu kỳ cá nhỏ đồng thời, canvas 540×960. Bốn mẫu xen kẽ Trúc/toàn phòng và bốn cần phối hợp, mỗi mẫu khoảng 6–7,3 giây; không dùng thời gian `step()` làm FPS. Không có browser test khác chạy đồng thời lúc lấy mẫu.

| Model | Mẫu rAF/s | Trung bình rAF/s |
| --- | --- | ---: |
| Toàn Trúc | 0.978, 0.984 | 0.981 |
| Phối hợp 4 cần | 0.986, 0.959 | 0.972 |

Trung bình phối hợp chênh khoảng -0.88% trong mẫu ngắn này. Renderer Cloud phần mềm rất chậm ở cả hai trường hợp (~1 rAF/s, median khoảng 1,2 giây/frame); **không dùng kết quả này để tuyên bố FPS trên GPU/điện thoại thật** hoặc kết luận thống kê mạnh từ chỉ bốn mẫu. Không thấy chênh lệch lớn giữa hai bộ trang bị trong phép đo này, nhưng cần profiling trên thiết bị phát LIVE thực tế. Giữ nguyên chất lượng đồ họa/camera theo phạm vi, không hạ chất lượng để làm đẹp số.

Rod geometry/material/template được cache; riêng buffer cong của Trúc độc lập khi cần. Hạt nâng cấp dùng chung hai mẫu giấy, chỉ tạo bản sao lúc phát và tháo khỏi scene khi xong; tránh tạo sáu texture cho từng nhân vật ngay khi load. [Mẫu đo thô](reports/fishing-v2-performance.json).


## Thông số có thể tinh chỉnh

`defaultFishingBalance()` hoặc UI lưu cấu hình: hai bảng trọng số nhóm, luck/missed/lineBreak từng cần, XP unlock, autoEquip. Catalogue `RODS` quản lý chỉ số, màu/họa tiết, metadata tip; `fishing-outcomes.js` quản lý khoảng thời điểm đứt và thời lượng phục hồi; `fishing-cycle.js` quản lý pose/phase. Các mức mặc định tuân theo đề bài, không tự nerf/buff bảng sau mô phỏng.

## Giới hạn và đề xuất cân bằng

- Không kết luận FPS trên điện thoại thật từ renderer phần mềm của Cloud. Video/ảnh chứng minh hình học và vòng đời; benchmark live-loop được báo riêng.
- Lợi thế kép có thể đáng kể: full roll Thần Long trên thác kỳ vọng khoảng **208,40 XP**, so với **83,94 XP** cho Trúc hạ nguồn, tức **2,48 lần** trước lock/cooldown/di chuyển. Xác suất lớn tương ứng khoảng **16,72% / 5,64%**. Đây là hệ quả bảng yêu cầu, không tự đổi bảng để che chênh lệch.
- Trong phiên 60 người, lịch full roll 7 giây/toàn phòng và small-only bổ sung được giữ nguyên. Nhân vật thử của người vận hành vẫn có lịch tự câu 15 giây riêng như trước; cần tách ảnh hưởng này khi so sánh người mới/đã nâng cấp. Nếu đưa vào phòng LIVE thật, nên đánh giá lại quyền tự câu của tài khoản thử và lợi thế điểm/XP theo vùng bằng dữ liệu nhiều phiên, thay vì tăng tần suất bot trong V2.
- Cân nhắc sau khi có dữ liệu LIVE: điều chỉnh ngưỡng XP hoặc lợi thế nhóm ở trên thác nếu top duy trì quá lâu; V2 giữ các con số đã yêu cầu. Không bổ sung cơ chế ngoài giai đoạn 1–2.
- Vite vẫn cảnh báo chunk ứng dụng lớn hơn 500 kB; build thành công. Các source/test fixture/studio không là entry production. LIVE bridge vẫn là giao diện sự kiện mô phỏng hiện có, không tích hợp API TikTok mới.
