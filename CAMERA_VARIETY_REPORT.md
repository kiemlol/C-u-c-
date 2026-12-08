# Flexible overview visits and camera flow

This update replaces mandatory fish → previous overview → fish alternation. It changes camera navigation/selection only; fishing activity, species weights/points, the 60-player map, animation, manual controls and global one-big-fish admission are unchanged.

## Wide navigation

`camera-overview-roam.js` chooses another populated river region at random, favors less-visited players and avoids nearby/repeated destinations. A visit is a navigation request, not an actor shot: the director remains in `OVERVIEW`, showing the river and both banks. Its RNG is separate from gameplay.

`camera-overview-path.js` accepts a new region as a spring goal and pauses cruising briefly on arrival. The physical camera is never teleported; its position springs keep their velocity through region changes. Slow river cruising continues between visits. Timers pause during actor shots and manual/follow/overview-lock operation.

`camera-shots.js` holds the existing overview distance and FOV across ordinary overview visits. `camera-wide-view.js` also holds the actual camera-to-look-at range: independent position/target easing otherwise shortens that range during a fast pan even with a constant zoom value. When leaving the wide hold, the look-at driver inherits the currently rendered position and measured velocity, without a zero-velocity reset. The underlying spring module is unchanged. It can shorten the required river window down to 20 units to fit that wide scale, retaining both banks and the local anglers rather than zooming toward a person. Adaptive safety can reframe if the viewport/population changes. Operator zoom releases the hold intentionally. Actor-specific fitting slack is no longer added to overview distance. Near/foreground blur remains off.

## Non-repeating shot flow

`camera-director.js` can continue directly from a completed fish shot to a different player's fresh small-fish cycle. `camera-small-fish.js` exposes the same validated, fair random selector for these continuations; it never queues stale catches. A showcase is allowed to finish first, and important queued events retain their priority.

When the director chooses overview, it requests a different populated region, excluding the last closeup subject. It no longer restores a saved/default overview anchor. In sparse rooms with no meaningfully different region, it stays near the current populated area instead of flying to empty scenery.

## Configuration

| Setting | Default |
| --- | ---: |
| Ordinary wide visit interval | 10–18 settled overview seconds |
| Minimum region travel | 16 world units |
| Arrival pause before slow cruising | 2.8 s |
| Retry when no other region exists | 5 s |
| Small-fish continuation chance | 45% |
| Continuation chance after big fish | 30% |
| Maximum additional fish shots in one run | 2 |
| Overview rest before a new ordinary opportunity | 8–12 s |

A continuation still requires a live bite/early fight of age ≤2.2 s, on a different player. Thus the random decision is never a promise to show a fish that has already finished. There is no fixed list of camera moves or shot order.

## Browser evidence

The 1080×1920, 60-player quiet-room fixture made **6 wide visits in 100 simulated seconds**. Its held zoom-driver distance was **118.8571**, while the actual physical camera-to-look-at distance stayed at **118.5868**, varying by less than **0.000000001** world units; FOV stayed at **28°**. Physical movement stayed within the existing velocity bound, with no teleport. The observed river center covered Z≈11 to Z≈159.

The same fixture verified the direct transition **player 5 → player 45**, with **no overview frame in between**. It then returned to wide overview around **player 8 / Z≈17**, away from the last catch at **Z≈133**. Manual and Overview Lock did not initiate random visits. Required subjects were inside the safe frame after settling; foreground blur stayed off.

The normal, complete-scene 10-minute session with 24 players recorded:

- Overview **292.20 seconds / 48.70%**.
- **29** small-fish shots across **21** players, including two self-player shots.
- **10** direct fish continuations, **39** regional overview return decisions and **38** actual wide region visits (including event returns).
- Zero idle closeup tours, zero stale/invalid fish selections and zero JavaScript page errors.
- **688** small-fish starts, including **650** by guests: identical to the preceding gameplay version under this fixture. Camera decisions did not alter catches.
- Maximum simultaneous big-fish cycles: **1**.

## Ten-minute logic fixtures

| Players | Overview | Small shots | Direct fish continuations | Regional return decisions | Max simultaneous big fish |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 82.21% | 11 | 0 | 14 | 1 |
| 6 | 45.43% | 35 | 14 | 27 | 1 |
| 12 | 44.7% | 35 | 12 | 28 | 1 |
| 24 | 44.29% | 32 | 13 | 29 | 1 |
| 60 | 46.29% | 36 | 13 | 28 | 1 |

Logic fixtures use production admission, poses, bot scheduling and director decisions; walking/rank paths are approximated. The browser session above uses the complete scene.

## Validation and artifacts

New tests cover random populated-region visits, held wide distance/FOV, physical spring continuity, pause/reset, no camera control theft, direct fish chaining, showcase protection, bounded continuation runs and unchanged gameplay RNG. Existing feedback browser screenshots now wait for a moving camera to settle before checking final safe framing; the exact safe-area assertion remains.

[Wide visit browser results](reports/camera-variety-browser.json) · [Complete scene](reports/camera-variety-natural-session.json) · [Logic fixtures](reports/camera-variety-simulation.json)

![Different regions at the same wide scale](reports/camera-variety-regions.jpg)

[Six-second overview-pan clip](reports/camera-variety-wide-pan.mp4), captured deterministically at 360×640 / 6 fps. Full-resolution composition screenshots use 1080×1920. This clip is not a native device FPS benchmark.

Passed `npm test`, `npm run build`, the new wide-visit/direct-chain browser fixture, the complete-scene natural fishing session and the deterministic pan capture. Regression suites cover UI/persistence, fishing phases, global-lock cleanup and bridge events, priority interruption, manual/follow input and mobile framing. The build retains Vite's existing large-bundle advisory.
