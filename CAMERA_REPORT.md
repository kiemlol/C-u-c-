# Cinematic camera director

## Architecture

- `camera-director.js`: stateful selection, modes, priorities, bounded/deduplicated queue, per-player gift bursts/cooldown, screen-time accounting and fair tours. The optional live context contains actor routes and actual fishing rigs. A queued fishing event is identified by its cycle start and becomes invalid as soon as that cycle ends. Active fishing follows bite/fight/hoist/display without changing actor or resetting camera velocity. Showcase is protected. Joining ends after arrival plus settling; promotion gets departure and arrival windows instead of following a long uneventful route forever.
- `camera-shots.js`: shot profiles and browser integration. Collects world-space character/name bounds, transformed rod tip, hook and actual fish Box3 corners. Uses cached math objects, one selected rig, dirty viewport layout, and throttled tree/cliff raycasts. Framing is independent from selection. Exposes `songMo.camera.spec` (position, lookAt, focusTarget, distance, yaw, pitch, FOV, transition/shot duration, safe bounds) and projection diagnostics.
- `camera-framing.js`: perspective distance solver; retains the old pure framing export for compatibility. The solver sizes the shot to world extrema, aspect and available safe rectangle rather than a fixed zoom.
- `camera-motion.js`: critically damped springs with velocity continuity and bounded acceleration/speed. Angles unwrap by the shortest path. Far travel uses a controlled faster transition; ordinary moves use distance-dependent 1–2.5 second settling targets. No camera teleport or per-phase velocity reset.
- `scene.js`: join, bite, gift and promotion event wiring; named camera controls; render-rectangle label projection. Gameplay points, inventories, player storage and fishing poses are unchanged.
- `style.css`: collapsible camera options; controls disappear in clean cinema mode.

`harness.js`, `angler.js`, `game.js`, `river-life.js`, `fishing-cycle.js` and all Papercraft library files remain unchanged. The custom controller exclusively owns the camera through the existing harness API. Pointer handlers capture canvas input before harness handlers, avoiding fold/drag conflicts.

## Modes and tuning

Open **Cài camera**. Choose Auto Cinematic, Overview Lock, Follow Player, or Manual. Select the follow player separately. Canvas drag enters Manual, wheel zooms, Shift/right-drag or arrow keys pan. **Camera tự động** resumes Auto explicitly. Manual timeout defaults to disabled (0 seconds).

Safe margins default to top 10%, bottom 22%, left 5%, right 15%. They are adjustable, are not a claim about universal TikTok overlays, and combine with the actual visible leaderboard. Dimensions come from `H.frame` and the canvas CSS rectangle; `?size=1080x1920` and letterboxing are supported. Projection validation counts extrema outside the configured rectangle and feeds bounded distance slack back into framing.

`CAMERA_CONFIG` controls safe margins, near/far distance (26/185), gift threshold (350 points) and manual timeout. `SHOT_PROFILES`/the profile table define per-shot yaw, pitch and FOV. Angles are limited to the paper-safe neighborhood (profiles ±8 degrees yaw, 42–50 degrees pitch, occlusion correction up to 55; Manual ±12 yaw, 38–55 pitch). Motion limits are in `camera-motion.js`; queue size (24), minimum hold (1.2 s), actor-switch cooldown (1.5 s) and gift cooldown (8 s) are in the director configuration.

Gift bursts aggregate across 3 seconds and do not modify awarded points. Successive spotlight gifts merge rather than causing repeated cuts. Promotion movement itself and player identity are preserved.

## Validation

`npm test` covers existing scoring/persistence and fishing continuity, old director/framing contracts, plus live shot lifecycle, stale cycles, simultaneous fish, showcase protection, gift coalescing/threshold, queue limits, promotion departure/arrival, fair tours, manual ownership, spring FPS independence (30/60/120 Hz), angle wrapping and adaptive fit.

Existing Playwright scripts are run with `TEST_BASE_URL=http://localhost:3002`: browser, river-browser, framing-browser, characters-browser, capture. Only transport was made configurable. The joining assertion in characters-browser now waits 1.6 seconds instead of 0.5 because the new 1.5-second actor-switch cooldown is intentional; walking, identity, phase and mobile assertions are retained.

`tests/cinematic-browser.cjs` exercises 390x844/1 player, 1440x900/12 players and exact 1080x1920/24 players, HUD/cinema, lower and upper banks, fight/showcase, burst gifts and promotion, competing big-fish cycles, transitions and Manual/Auto ownership. It saves projected-bound diagnostics, screenshots and Playwright WebM recordings in `frames/`. Frames and logs are excluded from source control.

## Practical limits

The queue and fixed-step checks are deterministic; browser event timing and software video recording are not performance benchmarks. Native-device FPS and real TikTok overlay placement still require testing on the intended livestream hardware. No TikTok API integration was added.

Occlusion avoidance is a best-effort raycast with pitch correction, not a guarantee for every possible foreground tree at every instant during a far transition. The controller checks the selected head ray; it does not solve full-scene occlusion for every fish extremum. HUD space and very conservative custom safe margins can force a wide shot. The distance cap prevents flying outside the dressed world, so impossible custom framing constraints are reported by `songMo.camera.metrics.outside` rather than silently claiming success.

### Executed results

- `npm test` and production build passed. Vite retains a bundle-size warning (about 253 kB gzip); no build error.
- All five pre-existing browser/capture scripts completed successfully; no assertions were removed. Main gameplay checks, fishing attachment, framing, character phases and mobile persistence remain covered.
- Three cinematic cohorts passed: 1 player at 390x844, 12 at 1440x900 and 24 at exact 1080x1920. At sampled showcase frames, all tested extrema were inside the configured safe rectangle (`outside=0`), the selected head ray was unobstructed, and all cohorts had zero page errors. These sampled results do not imply that every transient frame is guaranteed clear.
- Stress browser passed retained velocity on mid-transition interruption, competing big fish, queued gift/promotion, arrival at the upper level, Follow/Manual UI, and a configured manual timeout (still Manual before timeout, then Auto afterward).
- Screenshots and WebM recordings were generated; showcase frames and a video contact sheet were visually reviewed. `frames/cinematic-preview.mp4` is a short validation recording, not a native-device FPS benchmark.
- An event queued so late that less than 0.8 seconds of the display phase remains is discarded. Fixed-step restart resets camera springs, queue accounting and fit slack; shot changes themselves never reset spring velocities.

The browser tests accept `TEST_BASE_URL` to reuse a configured server. The extended suite uses port 3002. Video support requires `npx playwright install ffmpeg`; no production dependency was added.
