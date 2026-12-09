# Huyết Ảnh & Liêm Huyết Nguyệt

Added an optional standing 2D Papercraft character and scythe fishing-rod appearance, based on the supplied visual reference. The reference image is not shipped as a texture. All silhouettes, printed details and lightning ribbons are generated locally as layered cut-paper meshes.

## Visual design

- **Huyết Ảnh:** pale silver/lavender layered hair, ruby eyes, red cheek crack, oversized black hood with crimson lining/cracks, charcoal scarf, ragged black/crimson cape, silver thorn pauldrons, gauntlets/greaves and a red chest jewel. Seven facial expressions use the existing bite/fight/hoist/display/regret/blink/idle animation system. Cape panels articulate during walking and fishing.
- **Liêm Huyết Nguyệt:** black wrapped shaft, silver barbs, pommel ruby, horned silver skull and asymmetric silver/crimson crescent. The rod is held upright at rest and uses the existing two-hand pulling IK for large-fish fights. Its upper shaft bends with fishing load.
- Five intermittent crimson lightning ribbons with lighter red cores surround the blade. Geometry/materials are cached, transforms and visibility are independent per actor, and the 6 Hz sequence uses simulation time without random draws, extra lights or a screen flash.

This is an **appearance**, not an unbalanced fifth rod tier. All four existing stat tiers, owned rods, odds, XP, points and the room-wide big-fish lock retain their behavior. A player can combine either character appearance with either normal rods or the scythe.

## How to use

Open **Trang bị → Bộ Huyết Ảnh**. Choose a player, then **Mặc Huyết Ảnh** and **Dùng lưỡi hái**. Use **+ Thêm Huyết Ảnh để thử trong map** to add a new demo player through the normal room admission/join route. Capacity checks still apply. Nothing is automatically inserted into an existing saved room.

Appearance changes are saved with player data. During a fishing cycle, changes are queued until completion/cancellation; the cycle stores its original character and rod appearance. Old saves receive the classic appearance without resetting progress. A reload applies any valid pending appearance because active cycles are not restored.

## Integration and files

- `appearance.js`: IDs, validation and idempotent migration.
- `reaper-art.js`, `reaper-assets.js`: silhouettes, palette, UI illustration, paper character layers and cape animation.
- `scythe-assets.js`: weapon layers, real blade-point `rodTip`, flex pivot, lightning and framing anchors.
- `rod-assets.js`: cached scythe template available for every existing stat tier.
- `angler.js`: skin switching around the stable actor/rod/line rig, shared template clones, two-hand scythe grip and continuous upright-rest transitions.
- `game.js`, `fishing-rods.js`, `river-life.js`: persistence, deferred cosmetic changes and cycle appearance snapshots.
- `fishing-ui.js`, `scene.js`, `style.css`: appearance selector/demo player, status and higher name labels.
- `camera-shots.js`: adds the actual hood/cape extent and four transformed scythe/lightning anchors to adaptive framing. Existing shot profiles, pitch/yaw/FOV, motion and scheduling are unchanged. Enlarged props can require more framing room.
- `tests/reaper.test.js`: appearance, migration, deferred swap, cancellation, persistence, unchanged RNG/stats, shared assets, independent deterministic FX, real tip and both-hand IK on both banks in successful/failed cycles.
- `tests/reaper-browser.cjs`: production UI/demo/reload, live deferred swap, upper dock/both banks, 1080×1920 and 390×844 framing.
- `tests/reaper-studio.html`, `tests/reaper-studio.cjs`, `tests/reaper-video.cjs`: reproducible source asset gallery and deterministic animation capture; not bundled into production.

## Validation

All of the following were actually run:

| Check | Result |
| --- | --- |
| `npm test` | Passed the full existing suite plus the new appearance tests, including 800,000 probability rolls, outcome/XP/lock/RNG regressions and the room simulation. [Log](reports/reaper-unit-tests.txt) |
| `npm run build` | Passed. Vite retains its existing >500 kB chunk warning; current JS is ~998 kB before gzip. [Log](reports/reaper-build.txt) |
| `node tests/reaper-browser.cjs` | Passed UI/demo/save/reload/deferred swaps, upper dock and both banks at 1080×1920 and 390×844. All six showcase checks have zero required framing points outside the safe region, no page errors, maximum tip-to-wire error <0.00000007 world units, fish mouth-to-bait separation 0.02. [Data](reports/reaper-browser.json), [log](reports/reaper-browser.txt) |
| Existing `node tests/big-fish-tug-1080.cjs` | Passed all four original rods, actual line connection, big-fish lock and full-fish showcase framing. [Data](reports/reaper-classic-rods-browser.json), [log](reports/reaper-classic-rods-browser.txt) |
| `node tests/reaper-studio.cjs` | Rendered idle portrait, pulling and walking without browser errors. [Log](reports/reaper-studio.txt) |
| `node tests/reaper-video.cjs` | Captured 80 deterministic frames at 8 fps: idle lightning followed by large-fish pulling/showcase/recast poses. Encoded as a 10-second MP4. [Log](reports/reaper-video.txt) |
| Final production UI smoke check | Player selector and both appearance buttons applied the new set; corrected SVG preview/paper button styles rendered without page errors. [Log](reports/reaper-ui.txt) |

Reviewed the portrait, pulling pose, live showcase, mobile standing frame, equipment preview and eight-frame video contact sheet. The wide blade and hood fit; the line stays attached, the hands grip the shaft, and the localized red bolts follow the blade. The live character keeps the existing paper material and standing silhouette.

Captures use Chromium with software rendering; they are visual/regression checks, not a device FPS benchmark. The studio clip isolates the character/rod and does not render a fish or the river; live fish/line placement is shown in the game screenshots and checked in the production browser tests. A full room of 60 reaper/scythe sets has not been FPS-benchmarked on a phone.

## Evidence

- [Character portrait](reports/reaper-portrait.jpg)
- [Pulling pose](reports/reaper-portrait-reel.jpg) · [Walking pose](reports/reaper-portrait-walk.jpg)
- [Live 1080×1920 showcase](reports/reaper-showcase-10-1080.jpg) · [Opposite bank](reports/reaper-standing-9-1080.jpg)
- [Equipment selector](reports/reaper-equipment.jpg)
- [10-second animation clip](reports/reaper-motion.mp4) · [Contact sheet](reports/reaper-video-contact.jpg)

## Tuning

The palette/silhouettes live in `reaper-art.js`; armor layers in `reaper-assets.js`; crescent/skull/lightning paths in `scythe-assets.js`; flash cadence in `rod-assets.js`; grip/rest-angle adaptation in `angler.js`. Rod stat data remains in the original `fishing-rods.js`/balance tables. The new set has no independent rarity, price, XP requirement or gameplay advantage.
