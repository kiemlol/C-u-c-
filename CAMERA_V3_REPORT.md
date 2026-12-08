# Camera V3: local overview, balanced cadence, 60 seats

The existing shot angles, FOV, showcase composition, spring controller, safe-area projection, gameplay weights, scoring and room-wide big-fish lock are preserved. This change narrows only the overview's framing inputs, gives its river journey persistent state, adjusts low-priority scheduling, and extends the downstream map for 60 players.

## Implementation

- `camera-overview-path.js`: independent river progress/direction/velocity, 0.9 world units/s cruising speed, eased endpoint reversals. Advances only during overview; resumes its previous region, or a nearby populated region after a distant event. No camera spring velocity reset.
- `camera-shots.js`: overview framing includes only the current local window and its anglers, both banks and the river centerline `rx(z)`. The waterfall contributes only near the upper river. Shot profiles and all actor-shot geometry are unchanged. Exposes overview distance/time and actual smoothed target/camera Z travel measurements.
- `camera-small-fish.js`: one pending opportunity, not a stored catch. Busy periods retain it for up to 24 seconds; eligible candidate search retries for six seconds. Candidates must still be in bite/early fight. Own camera RNG remains separate from gameplay RNG.
- `camera-director.js`: retains overdue tour opportunities across intervening events. Fair exposure selection with random choice among similarly exposed anglers. Alternates low-priority opportunities; a missed bite can become a tour after the tour cooldown. Important events retain their existing priority and protection.
- `world-config.js`, `game.js`, `scene.js`, `river-life.js`: capacity 60; same 6.4-unit seating rows; downstream river to Z=230 and ground to Z=290, with shared-print trees, flowers and rocks in the new region. Manual panning can reach the extension.

## Tuning

`CAMERA_CADENCE` in `camera-small-fish.js`:

| Setting | Value |
| --- | ---: |
| Small-fish selection interval | 12–20 s |
| Small-fish shot maximum | 8 s |
| Minimum overview before low-priority shots | 8 s |
| Tour interval | 20–30 s |
| Tour duration | 6–8 s |
| Pending small-fish opportunity limit | 24 s |
| Eligible candidate retry window | 6 s |

`OVERVIEW_PATH_CONFIG` in `camera-overview-path.js`: speed 0.9, window 28–40 units, endpoint easing zone 4 units, base context padding 1. Dense groups smoothly increase padding to 1.5; this is fitting headroom, not a distance clamp. With six or fewer anglers the window can shrink to 20 units, while preserving a river segment rather than becoming a single-character shot. The original global near/far camera safeguards remain unchanged.

## Ten-minute deterministic room simulation

Normal production catch cadence: one simulated player attempt per seven seconds, production weighted RNG, fishing phases, scoring, lock admission and director. There are no injected gift/join/big-fish bursts. Movement/promotion paths in this fast logic fixture are approximated; a separate browser run uses the complete scene.

| Players | Overview | Tours | Small shots/min | Big shots | Longest overview | Changes/min | Actor switches/min | Max simultaneous big fish |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 60.81% | 23 | 0.5 | 5 | 20.85 s | 6.3 | 0 | 1 |
| 6 | 53.36% | 18 | 0.6 | 8 | 21.25 s | 7.3 | 3.6 | 1 |
| 12 | 52.63% | 16 | 0.8 | 9 | 20.35 s | 7.5 | 3.6 | 1 |
| 24 | 52.98% | 19 | 0.9 | 9 | 21.43 s | 7.2 | 3.8 | 1 |
| 60 | 51.58% | 18 | 1.0 | 10 | 21.43 s | 7.0 | 3.7 | 1 |

The same 24-player V2 seed produced 77.93% overview, zero tours, 0.7 small shots/min and a 55.45-second longest overview. Both versions produce exactly 79 catches, 9 big cycles and 71 small cycles: camera cadence has not changed gameplay RNG. V3's overview share is near, but slightly above, the requested 40–50% reference for multi-player rooms; the eight-second overview floor is retained rather than enforcing a quota. A one-player room naturally spends more time in overview because overlapping fishing attempts are rejected while its sole angler is busy.

## Browser and visual verification

Evidence and final browser measurements are recorded in `reports/camera-v3-browser.json` and `reports/camera-v3-session.json`. Regenerate screenshots with `node tests/overview-v3-browser.cjs` and a one-minute fixed-step gameplay capture/full ten-minute scene run with `node tests/overview-session-browser.cjs` against the build served on port 3002.

The before/after distance comparison reconstructs V2's global framing demand from the same occupied bounds and compares it to V3's actual smoothed distance over a 60-second overview run. The 24-player case is additionally confirmed by a separate browser rendering of commit `93be320`: its actual mean distance is 185.00 over the same 60 seconds (`reports/camera-v3-baseline-render.json`). Other baseline cohorts use the reconstructed framing demand. The one-person view near the waterfall deliberately has less reduction: preserving both banks and the elevated landing takes precedence over an arbitrary zoom target.

Video is captured deterministically at 540×960 and six frames per simulated second; composition screenshots use 1080×1920. It demonstrates actual scene state and camera progression, not native device FPS. The separate real-time browser recording also exercises the normal animation loop. No claim of 60 FPS on phones or with 60 players is made from software-rendered Chromium.

## Test changes

Existing tour/cadence timing assertions were updated for the intentional 8-second overview / 20–30-second tour policy. The isolated small-fish scheduler fixture disables tours so it continues to test the scheduler independently. Lock, priority, phase, framing, manual-control and RNG checks remain. New tests cover persistent path movement/pause/resume, bounded travel speed, pending opportunities, unchanged tour deadlines, and 60-player admission with the 61st rejected. Simulation assertions additionally protect tour availability, bounded quiet periods, and unchanged 24-player catch outcomes.

### Visual adjustments and startup behavior

Reviewing the 60-player downstream image exposed kraft backs on new vegetation: automatic asset orientation had been calculated from the old upstream camera. New downstream cards now face the local camera side explicitly, and crossed tree prints use mirrored artwork on both faces. This fixes the extension's assets without changing camera angles or the original map's props.

The legacy cinematic browser test now waits for DOM readiness and allows 180 seconds for navigation and harness initialization on software-rendered Chromium; its gameplay/framing assertions are unchanged. The previous 30-second load wait timed out while multiple WebGL fixtures compiled concurrently.

### Portrait overview measurements (60-second browser samples)

| Players | V2 global framing demand | V3 actual average distance | Closer | Local window | Actual look-at Z travel | Actual camera Z travel |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 88.26 | 86.68 | 1.80% | 20 | 9.27 | 22.79 |
| 6 | 97.65 | 78.28 | 19.84% | 28.8 | 22.51 | 35.57 |
| 12 | 129.11 | 91.27 | 29.31% | 31.6 | 29.02 | 32.43 |
| 24 | 185.00 | 135.13 | 26.96% | 35.2 | 45.82 | 86.84 |
| 60 | 185.00 | 142.84 | 22.79% | 40 | 54.00 | 69.09 |

The 60-player baseline is a theoretical V2 framing demand: that version did not admit more than 24 players. Visible scenery outside the local framing window remains rendered naturally; the window selects required composition subjects, rather than clipping the world. The sparse one-player path slows and turns frequently within its small populated region.

### Evidence

Before/after, V2 on the left and V3 on the right (24 players):

![V2 versus V3](reports/camera-v3-before-after.jpg)

[Downstream seats with 60 players](reports/camera-v3-60-lower.jpg). [Deterministic gameplay video](reports/camera-v3-gameplay.mp4).

Passed `npm test`, `npm run build` and browser suites: `browser.cjs`, `river-browser.cjs`, `characters-browser.cjs`, `framing-browser.cjs`, `room-browser.cjs`, `cinematic-stress.cjs`, `cinematic-browser.cjs`, `capture.cjs`, plus the new V3 cohort and normal-session fixtures. The build retains Vite's existing large-chunk advisory; this update does not split the Papercraft/Three.js bundle.

Camera Z travel includes the Z component of distance adjustment as well as the river journey; look-at travel isolates the observed region more closely. Telemetry resets on restart and excludes jumps across separate overview runs.


## Complete-scene ten-minute verification

`tests/overview-session-browser.cjs` ran the real scene, normal seven-second bot clock, actual walking/rank paths, fish rigs, scoring and camera for 600 simulated seconds (36,000 fixed steps), without injecting catches. It captured the first 60 seconds at 540×960/6 fps and then continued the same session to ten minutes. All page-error checks passed.

| Metric | Real scene, 24 players |
| --- | ---: |
| Overview time | 305.42 s / 50.90% |
| Ordinary tours | 19 |
| Small-fish shots | 10 / 1.0 per minute |
| Big-fish shots | 9 |
| Longest continuous overview | 15.48 s |
| Scene changes | 77 / 7.7 per minute |
| Changes between different anglers | 40 / 4.0 per minute |
| Persistent overview path distance | 247.65 world units |
| Smoothed overview look-at Z travel | 771.10 world units |
| Actual overview camera Z travel | 2520.14 world units |
| Maximum simultaneous big-fish cycles | **1** |
| JavaScript page errors | **0** |

The path distance measures gradual cruising only. Look-at and camera Z travel also include returning from actor compositions; camera Z additionally includes zoom movement. Startup camera telemetry includes a short initialization lead-in, while the director's session statistics cover exactly 600 simulated seconds. The final controller resets these telemetry counters on restart.

Visual review used the full one-minute recording's sampled frames as well as full-resolution screenshots: the river region advances, a small-fish shot reaches the upper-bank angler and returns, and ordinary tours observe anglers without requiring a bite. Both banks remain readable in the local overview. The downstream 60-player screenshot was reviewed again after fixing new vegetation orientation. Original showcase profiles were also verified by the legacy portrait/desktop cinematic suite.
