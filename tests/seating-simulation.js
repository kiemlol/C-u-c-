import assert from "node:assert/strict";
import fs from "node:fs";
import { FishingGame } from "../game.js";
import { SeatManager } from "../seat-manager.js";
import { BotFishingScheduler } from "../bot-fishing.js";
import { isBigFish } from "../fishing-rules.js";
const game = new FishingGame({
    players: Array.from({ length: 60 }, (_, id) => ({
      id,
      name: "P " + id,
      score: id < 14 ? 20000 - id * 600 : 1000,
      catches: [],
    })),
    slots: 8,
    seatingConfigVersion: 1,
  }),
  actors = new Map(
    game.players.map((p) => [
      p.id,
      {
        p,
        pos: { x: 0, y: 0, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        route: [],
        group: { position: { copy() {} }, parent: true },
      },
    ]),
  );
let moves = 0,
  arrivals = 0;
const seating = new SeatManager({
  game,
  actors,
  onMove() {
    moves++;
  },
  onArrive() {
    arrivals++;
  },
});
seating.sync(0, true);
game.fishingContextProvider = (id) => {
  const a = actors.get(id);
  return a
    ? { position: a.pos, moving: !seating.ready(id), exists: true }
    : null;
};
const bots = new BotFishingScheduler(),
  dt = 1 / 30,
  stats = {
    seconds: 1800,
    players: 60,
    rankEvents: 0,
    attempts: 0,
    maxConcurrentBigFish: 0,
    maxReservations: 0,
    maxStairQueueWait: 0,
    minMovingSeparation: Infinity,
    assignmentPasses: 0,
  };
let seed = Number(process.env.SEATING_SIM_SEED) || 2137;
const rng = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
for (let tick = 0; tick < 2400 / dt; tick++) {
  const t = tick * dt;
  for (const [id, c] of game.activeFishingCycles)
    game.updateFishing(id, c.id, t);
  if (t < 1800 && tick % 90 === 0) {
    const p = game.players[Math.floor(rng() * 60)];
    game.points(p.id, Math.floor((rng() - 0.38) * 15000));
    stats.rankEvents++;
  }
  if (tick === 18000) {
    game.slots = 3;
    game.recalculate();
  }
  if (tick === 18600) {
    game.slots = 8;
    game.recalculate();
  }
  seating.tick(t, dt);
  if (t < 1800)
    bots.update(
      t,
      game,
      {
        actors,
        busy: (a) =>
          game.activeFishingCycles.has(a.p.id) || !seating.ready(a.p.id),
      },
      (id, extraCast) => {
        const c = game.beginFishing(id, null, t, { extraCast });
        if (c) stats.attempts++;
        return !!c;
      },
    );
  let big = 0;
  for (const c of game.activeFishingCycles.values())
    if (isBigFish(c.spec)) big++;
  assert.ok(big <= 1);
  stats.maxConcurrentBigFish = Math.max(stats.maxConcurrentBigFish, big);
  let count = 0;
  const owners = new Set(),
    reservations = new Set();
  for (const seat of seating.seats.values()) {
    if (seat.ownerId !== null) {
      assert.ok(!owners.has(seat.ownerId));
      owners.add(seat.ownerId);
      assert.equal(seating.states.get(seat.ownerId).currentSeatId, seat.id);
    }
    if (seat.reservedBy !== null) {
      count++;
      assert.ok(!reservations.has(seat.reservedBy));
      reservations.add(seat.reservedBy);
      assert.equal(seating.states.get(seat.reservedBy).targetSeatId, seat.id);
    }
  }
  stats.maxReservations = Math.max(stats.maxReservations, count);
  if (tick % 30 === 0)
    for (const st of seating.states.values()) {
      const a = actors.get(st.id);
      if (st.waitingSince)
        stats.maxStairQueueWait = Math.max(
          stats.maxStairQueueWait,
          t - st.waitingSince,
        );
      if (st.status === "walking")
        for (const other of seating.states.values()) {
          if (st.id === other.id) continue;
          const b = actors.get(other.id);
          if (Math.abs(a.pos.y - b.pos.y) < 1.6) {
            const gap = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
            if (gap < stats.minMovingSeparation) {
              stats.minMovingSeparation = gap;
              stats.closest = {
                t,
                id: st.id,
                other: other.id,
                a: { ...a.pos },
                b: { ...b.pos },
                next: st.route[0],
                otherStatus: other.status,
              };
            }
          }
        }
    }
}
stats.seed = Number(process.env.SEATING_SIM_SEED) || 2137;
stats.maxTransferQueueSeconds = seating.maxQueueWait;
stats.moves = moves;
stats.arrivals = arrivals;
stats.assignmentPasses = seating.assignmentPasses;
stats.remainingMoving = [...seating.states.values()]
  .filter((s) => s.status !== "seated" || s.wantsMove)
  .map((s) => ({
    id: s.id,
    status: s.status,
    target: s.targetSeatId,
    pos: actors.get(s.id).pos,
    route: s.route,
    wait: s.waitingSince,
  }));
stats.reservations = [...seating.seats.values()].filter(
  (s) => s.reservedBy !== null,
);
stats.upper = seating.occupancy();
stats.stairLeases = [...seating.stairs];
stats.holdingPlaces = [...seating.holding];
stats.XP = game.players.reduce((n, p) => n + p.fishingXP, 0);
fs.mkdirSync("frames/stage3", { recursive: true });
fs.writeFileSync(
  "frames/stage3/" +
    (process.env.SEATING_SIM_SEED
      ? "simulation-" + process.env.SEATING_SIM_SEED
      : "simulation") +
    ".json",
  JSON.stringify(stats, null, 2),
);
console.log(JSON.stringify(stats, null, 2));
assert.equal(
  stats.remainingMoving.length,
  0,
  "all routes must settle during quiet tail",
);
assert.equal(stats.reservations.length, 0);
assert.equal(stats.stairLeases.length, 0);
assert.equal(stats.holdingPlaces.length, 0);
assert.equal(stats.maxConcurrentBigFish, 1);
assert.ok(stats.attempts > 500);
assert.ok(stats.minMovingSeparation > 2.35);
