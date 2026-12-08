# Overview-first camera cadence and room-wide big-fish admission

## Scope

Only event selection, timing and transient gameplay cycle admission changed. `camera-shots.js`, `camera-motion.js`, `camera-framing.js`, `harness.js`, `angler.js`, `style.css` and `fishing-cycle.js` are byte-identical to the preceding commit. No yaw/pitch/FOV, profile, showcase/overview angle, spring, adaptive fitting, safe-area, manual-control, asset, point value or original species weight was changed.

## Rules

- `fishing-rules.js` owns `isBigFish`: size >= 1.9. Gameplay, rig admission, scene event routing and camera validation share it. Rare species below that size are small for camera selection.
- `scene.catchFish()` submits a camera event only after a **big** cycle starts successfully. A small bite never enters the priority queue.
- `camera-small-fish.js` has a separate seeded LCG. Each opportunity is scheduled 30–50 seconds ahead. It selects one live small cycle in bite/early fight (age <= 2.2 s), prefers bite, and avoids repeating the last small-fish subject when another eligible player exists. Empty windows retry at 0.5-second spacing for at most 4 seconds, then are discarded and rescheduled. Blocked windows are skipped, not accumulated.
- `CameraDirector.config` accepts `SMALL_FISH_INTERVAL_MIN=30`, `SMALL_FISH_INTERVAL_MAX=50`, `SMALL_FISH_MAX_DURATION=8`, `OVERVIEW_MIN_DURATION=15`. Defaults are exported in `CAMERA_CADENCE`. Idle tours are scheduled no sooner than 90 seconds after the previous event, with a six-second cap and the same overview floor. Important events can interrupt the floor.
- Every completed event restarts the overview floor for low-priority scenes. Big fish can immediately preempt small scenes; joins, gifts and promotions cannot preempt an active big cycle. The big shot follows existing profiles through display and retains its subject during recasting. Camera modes never control the room lock. The test-guest button no longer resumes Auto implicitly while an operator has selected Manual, Follow or Overview Lock.

## Lock lifecycle

`FishingGame` owns `activeFishingCycles`, `bigFishOwnerId`, `bigFishCycleId`, and the read-only `bigFishLocked` getter. Admission is synchronous in `beginFishing()`. Unique, monotonically increasing cycle IDs prevent an old end/cancel call from releasing a newer cycle, including across restart.

While locked, `rollFish()` makes one weighted draw over the original species whose size is below 1.9; it uses no rejection loop and changes neither weights nor rewards. With no lock it performs the original weighted draw over the entire table using exactly one gameplay RNG sample.

All animated paths pass through `riverLife.start()`: player button, bot, bridge, and direct rig starts. A direct forced second big start is rejected; natural catches are filtered before admission so other players continue catching small fish normally. Asset construction and route/existence checks happen before acquiring a lock. A failed attachment releases admission.

The lock is held past the 7.7-second scoring/display boundary and released only at the actual 9-second animation completion. Cancellation, removed actors/players, orphan cycles and harness restart clean up synchronously or at the next fixed step. Restart clears transient rigs and cycles, not scores, catches or saved players. No timeout releases a lock.

## Reproducible ten-minute simulation

`node tests/room-simulation.js` executes 36,000 fixed steps (600 simulated seconds, dt=1/60) with 24 players. It uses production `FishingGame` admission and weighted RNG, `fishingPose` phase times and `CameraDirector`. Bot attempts follow the scene's seven-second clock; movement/promotion routes are approximated in this logic simulation. This is **not** ten wall-clock minutes of WebGL rendering or an FPS benchmark. It covers the lock/scheduling invariant; browser suites separately exercise actual rigs.

| Metric | Result |
| --- | ---: |
| Overview time | 467.58 s / 77.93% |
| Small-fish camera shots | 7 |
| Big-fish camera shots | 9 |
| Idle tours | 0 |
| Scene changes (including returns to overview, excluding phase-profile changes) | 35 |
| Scene changes per minute | 3.5 |
| Maximum simultaneous big cycles | **1** |
| Catches completed | 79 |
| Big / small cycles started | 9 / 71 |

Raw output: `reports/room-simulation.json`. Outcomes depend on seed and incoming important events. In this run, special events occurred often enough to postpone the optional 90-second idle tour; the overview itself continues its existing slow river movement.

## Tests and intentional updates

- `fishing-room.test.js`: same-step exclusivity; other players' small catches and scores; no-lock original distribution/RNG identity; filtered weighted draws; invalid/stale/cancel/reset/orphan releases; manual independence; small-cadence windows, retries, nonrepeat subjects, overview floor and immediate big preemption.
- `room-browser.cjs`: actual Three.js rigs, bridge catches while locked, scoring before recast completion, explicit rejected second big start, direct cancellation, restart, removed player and failed moving start.
- Existing director/tour timing tests now assert the new overview-first schedule rather than the old 16-second tour loop. Geometry tests use explicit Follow mode to inspect their unchanged framing without bypassing the new low-event floor. Guest tests explicitly return to Auto before testing automatic arrivals.
- Existing cinematic competing-big browser case now asserts first start succeeds and the second fails, retains showcase/phase/queue/manual checks, and verifies lock release after recasting. A synthetic stale-big camera fixture declares the second live cycle small so the camera still rejects an obsolete queued big event.
- `npm test` includes the new unit tests and the 600-second simulation. All old browser scripts and cinematic/stress scripts are rerun separately; no camera geometry assertions are loosened.

The lock belongs to the current `FishingGame` room instance, as do all existing gameplay and ranking data. No TikTok service, cross-tab server or distributed-lock infrastructure was added.
