import assert from "node:assert/strict";
import { lowerGardenLayout, upperGardenLayout } from "../river-gardens.js";
import { LOWER_HOLD_OFFSET, UPPER, riverX } from "../world-config.js";
import { OverviewRoam, OVERVIEW_ROAM_CONFIG } from "../camera-overview-roam.js";
import { FishingGame } from "../game.js";
import { CAMERA_CADENCE } from "../camera-small-fish.js";
import { SeatManager } from "../seat-manager.js";

const lower = lowerGardenLayout(),
  upper = upperGardenLayout();
assert.equal(lower.filter((i) => i.kind === "tree").length, 72);
assert.equal(upper.filter((i) => i.kind === "tree").length, 2);
assert.ok(upper.filter((i) => i.kind === "stone").length >= 8);
for (const t of lower.filter((i) => i.kind === "tree")) {
  assert.ok(Math.abs(Math.abs(t.x - riverX(t.z)) - 17.6) < 1e-8);
  const side = Math.sign(t.x - riverX(t.z));
  // Conservative whole-crown rectangles, including the curved downstream walk.
  for (let z = t.z - 4; z < t.z + 4; z += 0.1)
    for (const lane of [UPPER.upLane, UPPER.downLane]) {
      const x = riverX(z) + side * lane,
        dx = Math.max(0, Math.abs(x - t.x) - t.width / 2),
        dz = Math.max(0, Math.abs(z - t.z) - t.width / 2);
      assert.ok(
        Math.hypot(dx, dz) > 0.8,
        "tree crowns must clear the walking body",
      );
    }
  // Side entries/holding points lie in the 3.2-unit gaps between tree rows.
  for (const z of [t.z - 3.2, t.z + 3.2])
    for (
      let offset = UPPER.downLane;
      offset <= LOWER_HOLD_OFFSET;
      offset += 0.1
    ) {
      const x = riverX(z) + side * offset,
        dx = Math.max(0, Math.abs(x - t.x) - t.width / 2),
        dz = Math.max(0, Math.abs(z - t.z) - t.width / 2);
      assert.ok(Math.hypot(dx, dz) > 1);
    }
}
const actors = new Map(
  Array.from({ length: 60 }, (_, id) => [
    id,
    { p: { id }, pos: { z: -20 + id * 3.2 }, route: [] },
  ]),
);
for (const side of [-1, 1]) {
  const z = 30.4,
    a = {
      pos: { x: riverX(z + 1) + side * LOWER_HOLD_OFFSET, y: 0.08, z: z + 1 },
    },
    to = { zone: "LOWER_RIVER", side, x: riverX(z) + side * 6.2, y: 0.08, z };
  const route = SeatManager.prototype.makeRoute.call(
    { actors: new Map([[99, a]]) },
    { id: 99, newPlayer: true },
    to,
  );
  assert.equal(route[0].z, z + 2.6);
  assert.equal(
    route[1].z,
    z + 2.6,
    "overflow visitor must cross through a gap, not a tree row",
  );
  assert.equal(route.at(-1).tag, "seat");
}
function run(fps, config) {
  const r = new OverviewRoam(config),
    visits = [];
  let z = 0;
  for (let n = 0; n < fps * 120; n++) {
    const v = r.tick(1 / fps, actors, { fromZ: z });
    if (v) {
      z = v.z;
      visits.push({ id: v.id, at: v.at });
    }
  }
  return { r, visits };
}
const current = run(60),
  former = run(60, { intervalMin: 8, intervalMax: 14 });
assert.ok(current.visits.length >= former.visits.length * 1.8);
assert.ok(current.visits[0].at >= 4 && current.visits[0].at <= 6 + 1 / 60);
for (let i = 1; i < current.visits.length; i++) {
  const gap = current.visits[i].at - current.visits[i - 1].at;
  assert.ok(gap >= 4 && gap <= 6 + 1 / 60);
  assert.notEqual(current.visits[i].id, current.visits[i - 1].id);
}
for (const fps of [30, 120]) {
  const trace = run(fps);
  assert.deepEqual(
    trace.visits.map((v) => v.id),
    current.visits.map((v) => v.id),
  );
}
const pending = new OverviewRoam({ intervalMin: 4, intervalMax: 4 });
assert.equal(pending.tick(6, actors, { ready: false }), null);
assert.ok(
  pending.tick(0.01, actors, { ready: true }),
  "one due visit survives an ongoing pan",
);
const elapsed = pending.elapsed,
  serial = pending.serial;
assert.equal(pending.tick(20, actors, { allowed: false }), null);
assert.equal(pending.elapsed, elapsed);
assert.equal(pending.serial, serial);
const a = new FishingGame(),
  b = new FishingGame();
for (let n = 0; n < 1000; n++) {
  current.r.tick(1, actors, { fromZ: 0 });
  assert.equal(a.rollFish(), b.rollFish());
}
assert.equal(CAMERA_CADENCE.OVERVIEW_MIN_DURATION, 8);
assert.equal(CAMERA_CADENCE.SMALL_FISH_INTERVAL_MIN, 12);
assert.equal(CAMERA_CADENCE.SMALL_FISH_INTERVAL_MAX, 20);
console.log(
  JSON.stringify({
    oldWideVisits: former.visits.length,
    newWideVisits: current.visits.length,
    seconds: 120,
    interval: [
      OVERVIEW_ROAM_CONFIG.intervalMin,
      OVERVIEW_ROAM_CONFIG.intervalMax,
    ],
    lowerTrees: 72,
    upperTrees: 2,
  }),
);
console.log(
  "Passed close gardens/route gaps, more frequent wide-only visits, pending/manual ownership, FPS and gameplay RNG independence; other shot cadence unchanged.",
);
