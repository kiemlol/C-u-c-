# Camera and fishing feedback fixes

This update supersedes V3's automatic idle tours, following the user's latest feedback. Shot yaw, pitch, FOV, spring motion, event priorities, manual/follow/overview modes, ranking, per-species points and the one-big-fish lock are retained.

## What changed

- `camera-small-fish.js`: select among every player's genuinely fresh small-fish cycles (bite or fight, age at most 2.2 seconds). Avoid the last subject when alternatives exist; randomize among the least-shown eligible subjects, with a modest bite preference. Selection has no special case for `game.me`. The 12–20-second opportunity interval and separate camera RNG remain.
- `camera-director.js`: automatic idle tours and the idle fallback are disabled by default. A quiet room stays in moving overview. The optional tour implementation is retained behind `IDLE_TOUR_ENABLED` for compatibility; operator-selected Follow still works.
- `bot-fishing.js`, `scene.js`, `game.js`: the old single room-wide fishing attempt every seven seconds supplied too few guest bites compared with the self-player's 15-second cycle. Keep the seven-second full-species opportunity and add small-only weighted opportunities, spaced approximately `clamp(24 / botCount, 1, 3)` seconds, with ±15% timing variation. Successful starts rotate randomly among the least-served idle guests. Walking/busy players are skipped before drawing a fish. Extra opportunities cannot create a big fish; all starts still pass through gameplay admission and the global lock.
- `camera-overview-path.js`: the local window is now 26–38 units, with less dense-room fitting padding (maximum 1.2 instead of 1.5). Distance still comes from adaptive fitting rather than a new hard zoom clamp.
- `camera-shots.js`, `scene.js`: foreground/near blur gain is zero, removing the blurred lower riverbank. Background depth blur remains. No Papercraft runtime or shader edits.

A paused simulation still stays paused: manual catches can run while guests are paused. To test guest activity, the room setting “Tạm dừng người chơi mô phỏng” must be unchecked. This preference is preserved rather than silently overridden.

## Regression coverage

`tests/camera-feedback.test.js` checks random coverage of all 12 simultaneous eligible subjects, anti-repeat behavior, rejection of stale bites, no idle Auto zoom over five quiet minutes, independent manual/follow modes, unchanged filtered weighted selection, fair guest scheduling, pause and reset.

The existing tour lifecycle tests now explicitly enable the optional tour configuration. Default no-tour behavior is tested separately. The room simulation now uses the actual new bot scheduler and includes the self-player; V3's exact catch-count expectations were replaced because increasing small catches intentionally changes those totals. Existing lock, weighted RNG, scoring, phase and camera-motion tests remain.

## Ten-minute fixed-step room simulations

| Players | Small cycles started | Small camera shots | Different small-fish subjects | Self-player small shots | Idle tours | Maximum simultaneous big fish |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 37 | 16 | 1 | 16 | 0 | 1 |
| 6 | 309 | 30 | 6 | 5 | 0 | 1 |
| 12 | 387 | 27 | 11 | 3 | 0 | 1 |
| 24 | 679 | 25 | 17 | 1 | 0 | 1 |
| 60 | 705 | 31 | 29 | 1 | 0 | 1 |

These are fast logic fixtures using production fishing admission, fish weights, phases, the director and bot scheduler; rank walking is approximated. The browser fixture runs the complete scene with 24 players including a self-player for ten minutes, checks actual selected cycle validity, and visually tests both 24- and 60-player portrait views.


## Complete-scene browser results

1080×1920 Cinema, including a self-player named “Tui”. The 24-player session ran continuously for 600 simulated seconds with normal gameplay and real ranking/walking paths:

- 688 small-fish cycles started, including **650 by other players**.
- **25** small-fish camera shots across **18 different players**; only **one** selected the self-player.
- **Zero** invalid/stale selections and **zero** idle tours.
- Maximum simultaneous big-fish cycles: **1**. JavaScript page errors: **0**.
- Overview occupied **53.36%** of the session. Manual mode retained ownership while gameplay continued.

Paused-room checks at both 24 and 60 players stayed in overview for 75 simulated seconds, with no unsolicited character zoom. Actual foreground blur gain was **0**; background blur gain remained **1**. Required overview framing points were inside the safe area.

| Players | V3 overview average distance | New average distance | Closer |
| ---: | ---: | ---: | ---: |
| 24 | 135.13 | 105.93 | 21.61% |
| 60 | 142.84 | 110.34 | 22.75% |

The distance samples use the same 1080×1920 render size and 60-second overview measurement after settling. Raw data: [browser](reports/camera-feedback-browser.json), [logic simulations](reports/camera-feedback-simulation.json).

![Closer overview with clear foreground](reports/camera-feedback-overview.jpg)

Passed `npm test`, `npm run build`, the new `camera-feedback-browser.cjs`, and existing browser suites for core UI/persistence, fishing phases, lock/reset/bridge events, cinematic priorities/manual input, mobile framing and character animation.
