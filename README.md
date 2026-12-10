# Sông Mơ

A playable browser fishing game, in Vietnamese, built with Three.js and the [Papercraft skill](https://github.com/xikhar/papercraft). Procedural assets; no generated or third-party image assets.

Current landscape: the lower banks use the original pre-expansion scatter and full-size assets from a659dba, without reserved clear strips, width caps or seat-row alignment. The eight upper anglers still stand on planted soil, and wide-only visits remain every 4–6 overview seconds. See [LEGACY_BANK_RESTORE_REPORT.md](LEGACY_BANK_RESTORE_REPORT.md).

Water VFX now use layered matte paper ribbons, a curled waterfall lip, paper foam, irregular ripple arcs and pooled splash droplets. Map/camera/gameplay and the original fishing splash trigger times stay unchanged. See [PAPER_WATER_REPORT.md](PAPER_WATER_REPORT.md).

## Run

Node 22+:

```sh
npm ci
npm run dev
```

Port 3000, bound to 0.0.0.0. `npm run build` creates `dist/` for static hosting.

## Play

Enter a name. Your figure walks to a fixed riverbank position and fishes standing. “Thử cá cắn câu” uses the existing fishing outcome rules; “Thử quà tặng” awards 350 ranking points without fishingXP. The room keeps its existing full-roll cadence every 7 game seconds plus fair small-only rolls; individual bots take turns. By default, the Top 8 players with at least 1,000 points qualify for the upper river, with four positions on each bank. Positions remain stable within each area. Transfers wait for the current fishing cycle and use reserved destinations, rear paths and stairs. Room settings adjust the score threshold and 1–8 active upper positions. LocalStorage preserves your session, equipment, progress and seat IDs. Maximum 60 anglers.

The fish notebook tracks your discoveries. Sound, zoom, drag-to-look, interface-free stream view and responsive layouts are included. Press Escape to leave stream view.

## TikTok integration status

**This is a local simulation, not a connected TikTok LIVE client.** No real gifts are charged or received. No TikTok account is configured. A production bridge must receive real room events and validate them on a server; do not put API secrets in the browser. The current event interface accepts normalized events via `window.songMo.event()`:

```js
// playerId is the internal numeric ID in window.songMo.game.players.
songMo.event({ type: 'gift', playerId: 12, points: 350 });
songMo.event({ type: 'catch', playerId: 12 });
```

Multiple devices are not synchronized; rankings currently belong to one browser. No authentication, payments, production server, or live audience service is included.

## Verification

`npm test` checks game rules, rank changes and persistence.

`node tests/browser.cjs` runs headless Chromium at `/usr/bin/chromium`: join, fish, gifts, promotion/demotion, collection, settings, persistence, cinema view and phone layout. `node tests/capture.cjs` produces a deterministic settled desktop screenshot through the skill's fixed-step harness. Images are in `frames/`.

## Paper design

The complete paper specification is at the beginning of `scene.js`. `harness.js` and `vendor/lib` are the unmodified Papercraft runtime, under MIT; see `vendor/LICENSE`. All scene pieces and gameplay are written for this fishing valley. `?test` renders the tree, rock and flower material test; `?diag=key` checks shadows with the key alone; `?size=1080x1920` renders a vertical scene. The normal phone UI is also responsive.

## Living river update

Twenty-four fish species with small, medium and large paper models, segmented fins and moving tails. River highlights drift downstream; falling foam strokes and expanding splash rings animate the waterfall. Ambient fish breach on both levels.

Each catch is a 9-second deterministic cycle: bite 1s, fight 3.5s (sideways/near/far runs and breaches), hoist 1.2s, wriggle display 2s, recast 1.3s. The line begins at the transformed rod tip; the hook and fish mouth move together. Score and notebook update only after the 2-second display. Walking and rank relocation wait until the rig finishes recasting. The player's next bite starts automatically after 15 seconds when simulation is not paused.

`npm test` includes continuous pose and game rule tests. `node tests/river-browser.cjs` checks the catch phases, mouth attachment, deferred scoring and 24-species notebook on port 3002.

## Character and camera update

Original chibi anglers inspired by the supplied layout reference: big readable faces, colored fishing vests, hair and brimmed hats, with paper profiles for depth. Expressions change between neutral/blink, surprise, effort and joy. Walking swings opposite arms/legs; fishing has breathing, braced pulling, head motion, celebration and recasting. The pole grip follows the right hand.

Seating rows now use 6.4-unit spacing, extending the 24-player lower-bank capacity to z=56. River, floating highlights, jump zones, shore foliage and trees continue beyond z=90; the ground extends to z=155.

The event camera prioritizes big-fish bites over joining players, queues joining events, and visits a different random angler during quiet periods. Targets pan at a bounded speed with eased zoom; focus and shadow coverage track the camera. The camera status button toggles automatic shots versus overview, and the reset-view button returns to overview before resuming tours.

`node tests/characters-browser.cjs` checks walking, surprise/effort/happy states, extended lower seats, join and big-fish shots, touring, camera toggles and portrait rendering.

## Balanced camera and guest testing

Overview aims at the river centerline, with zero yaw. Cinema closeups aim slightly toward the selected bank while preserving both banks and removing the unused outer woodland. HUD space is accounted for separately in the projection using the leaderboard's actual bounds. Portrait and desktop compositions no longer share a fixed world-space right offset.

The “Thêm người thử” button is available with the HUD visible and in cinema mode. Each click adds a separate zero-point guest through the same join-event path, walks them to an empty seat, and directs a joining shot without replacing your own player. It resumes automatic camera and immediately retargets the test visitor unless a big-fish shot is active. The existing 24-seat room limit applies and reports a message when full.

`tests/framing.test.js` checks composition across banks and HUD modes. `node tests/framing-browser.cjs` checks portrait cinema overview, both-bank visibility on left and right closeups, repeated guest additions, camera targets, and player identity.

The overview-first scheduling and room-wide single-big-fish rules are documented in [ROOM_CADENCE_REPORT.md](ROOM_CADENCE_REPORT.md), including the reproducible 600-second/24-player simulation and exact camera timing configuration. Camera profiles, framing and motion remain unchanged.

## Camera V3 and 60-player map

V3 introduced an overview that visits a local river window instead of fitting the entire room. Its river progress pauses for events and resumes afterward. Its initial cadence used small-fish opportunities every 12–20 seconds and ordinary tours every 20–30 seconds. The feedback update below supersedes the ordinary-tour policy. Capacity is now 60, with extended downstream seating and scenery. See [CAMERA_V3_REPORT.md](CAMERA_V3_REPORT.md) for architecture, configuration, baseline comparisons, test details and measured limitations; older update sections above describe historical versions.

## Camera feedback fixes

The previous feedback update disabled automatic idle tours, fairly randomizes fresh small-fish subjects across guests and the self-player, increases guest small-fish activity, moves overview closer, and removes lower-bank foreground blur. [CAMERA_FEEDBACK_FIX.md](CAMERA_FEEDBACK_FIX.md) describes this policy and its tests; the earlier V3 cadence/report is historical.


## Flexible overview and camera flow

Auto overview can now rapidly visit another populated river region while holding its wide lens. A completed fish shot can lead directly to a different fresh catch or to overview elsewhere, without a mandatory return to the old anchor. [CAMERA_VARIETY_REPORT.md](CAMERA_VARIETY_REPORT.md) documents settings, regression tests and visual evidence.

## Rare fish collection

Twelve ancient and mythical fish have been added from the user’s reference collection, bringing the notebook to **24 species**. Each uses its own layered cut-card anatomy, printed armor/scales, eyes, teeth and fins, with articulated tail and fin flutter. The notebook draws the same shapes as the 3D assets. Existing catch indices and saves remain compatible; the room-wide one-big-fish rule still applies.

See [RARE_FISH_REPORT.md](RARE_FISH_REPORT.md) for the reference mapping, rarity weights, asset implementation and browser evidence. `node tests/rare-fish-browser.cjs` checks all 12 actual catch cycles against the production build on port 3002, with the source asset studio served on port 3003.

## Fishing Gameplay V2 — phases 1 and 2

Catches now use two-tier rarity/species rolls based on the actual river seat and equipped rod. Each admitted cycle snapshots its odds and resolves SUCCESS, MISSED or LINE_BREAK once. Failures recover automatically and keep the existing room-wide big-fish lock through recovery. Successful fish award their original score plus the same amount of fishingXP; gifts award no fishingXP.

The equipment button opens four Papercraft rods (Trúc, Thanh Trúc, Long Vân, Thần Long), unlocked at 0 / 1,500 / 6,000 / 20,000 fishingXP. Equipment changes wait until the cycle ends. Room settings include Fishing Balance with validated odds, thresholds, auto-equip and restore defaults. Existing saves migrate from valid catch history without using gift/ranking points or resetting progress.

See [FISHING_V2_REPORT.md](FISHING_V2_REPORT.md) for architecture, exact probabilities, migration, measured balance, 800,000 probability trials, 30-minute/60-player simulation and browser evidence. `FishingGame.catch()` now begins a cycle instead of awarding immediately; `landFish()` requires a valid, successful cycle at its award gate. The normalized LIVE event interface is unchanged. Camera profiles/cadence, bot cadence, map, capacity, fish models and base fish scores are preserved.

```sh
npm test
npm run build
node tests/fishing-v2-simulation.js
# production dist on :3002; source/studio on :3003
node tests/fishing-v2-browser.cjs
node tests/fishing-v2-extra-browser.cjs
node tests/fishing-v2-video.cjs
node tests/browser-regression-runner.cjs
node tests/fishing-v2-performance.cjs
```

## Camera Feedback V4 and species controls

AUTO overview now keeps moving at 1.3 world units/second and retains due random wide visits every 8–14 active overview seconds, even if adaptive framing has not settled. Wide visits preserve physical camera range/FOV. Realtime updates use bounded fixed-step catch-up so low rendering FPS no longer discards almost all camera/game time.

Ordinary common small/medium fish always succeed. Large or rare bites can fail; the same selected bite shot follows their failure/recovery, without a separate failure-triggered zoom. Room settings → Fishing Balance adds per-area large-fish multipliers, full-pool eligibility for existing extra casts, and 24 per-species weights/area multipliers with actual percentage previews, ranks and rarity indices. Upper-waterfall defaults now have a stronger advantage. The room still admits at most one large-fish cycle.

See [CAMERA_FEEDBACK_V4_REPORT.md](CAMERA_FEEDBACK_V4_REPORT.md) for root causes, migration, measured probabilities, transition checks and evidence. Earlier V2 probability tables describe the prior defaults.

## Standing 2D paper puppets

Anglers now use six original standing cut-paper designs with expressive faces, planar hip/knee/elbow animation and two-hand rod IK. All four rods are flat layered paper models with their real tip anchors. All 24 fish now have named head, lower jaw, body, rear body, tail and individual fin joints; caught and ambient fish use the same deterministic puppet animation. Fish face out into the river on either bank so large tails/fins leave the angler's face visible.

See [PUPPET_2D_REPORT.md](PUPPET_2D_REPORT.md) for architecture, screenshots, video and validation. Camera scheduling/profiles, gameplay odds, scores/XP, saved progress and the room-wide big-fish lock are unchanged. `node tests/puppet-2d-browser.cjs` captures the asset gallery and live scene on ports 3003 (source studio) and 3002 (production dist).

## Linked big-fish tug animation

Large-fish fights now share one deterministic motion track: fish running outward pulls the angler forward; reeling brings the fish closer while the angler leans back, raises the pole and braces bent knees with planted feet. Two-hand IK, rod flex and line tension use the same pose. Hoist/showcase/recast remain continuous and return to the original idle angle. See [BIG_FISH_TUG_REPORT.md](BIG_FISH_TUG_REPORT.md) for timing, parameters and browser evidence.

## Huyết Ảnh appearance set

Equipment now includes the optional silver-haired, red-eyed hooded **Huyết Ảnh** and skull/crescent **Liêm Huyết Nguyệt** with deterministic red lightning. Select a player or add a demo from **Trang bị → Bộ Huyết Ảnh**. The scythe uses the equipped rod tier's existing stats; cosmetics persist and wait until a cycle ends before changing. See [REAPER_SET_REPORT.md](REAPER_SET_REPORT.md) for implementation, images and validation.

## Stage 3: eight upper-waterfall bays

The upper river now has eight fixed fishing bays (four per bank), expanded paper land/water, timber platforms, open stair wells, rear walks/bridge, waiting alcoves, flowers and lanterns. Room capacity stays 60. Rank grants upper-river eligibility; `SeatManager` preserves stable seat IDs, reserves destinations, waits through active fishing cycles, and routes actors through the built stairs without teleporting. Settings allow 1–8 active upper bays. Old default-three saves migrate to eight; identifiable custom settings and player progress are preserved.

See [STAGE3_UPPER_DOCK_REPORT.md](STAGE3_UPPER_DOCK_REPORT.md) for geometry, traffic/reservation rules, migration, tests and visual evidence. `npm run test:seating-long` runs the 60-player score-churn simulation; `npm run test:browser` runs the browser regression suite on production port 3002 plus the asset studios on port 3003.

The ground now uses artisan layered paper banks, low folded meadow relief and cut-grass marquetry, with shared matte stock and unchanged navigation/water. See [ARTISAN_TERRAIN_REPORT.md](ARTISAN_TERRAIN_REPORT.md) for construction, scope checks and macro/overview renders.
