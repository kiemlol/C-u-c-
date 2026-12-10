import assert from "node:assert/strict";
import { FishingGame, FISH } from "../game.js";
import { SeatManager } from "../seat-manager.js";
import {
  UPPER,
  fishingSeats,
  migrateUpperSlots,
  navigationSurface,
} from "../world-config.js";
import { successSave } from "./fishing-fixtures.js";
const players = (n) =>
  Array.from({ length: n }, (_, id) => ({
    id,
    name: "P " + id,
    score: id < 8 ? 20000 - id * 1000 : 0,
    catches: [],
  }));
export function fixture(n = 60, extra = {}) {
  const game = new FishingGame(
      successSave({ players: players(n), paused: true, ...extra }),
    ),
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
  const seating = new SeatManager({ game, actors });
  seating.sync(0, true);
  game.fishingContextProvider = (id) => {
    const a = actors.get(id);
    return a
      ? { position: a.pos, moving: !seating.ready(id), exists: true }
      : null;
  };
  let t = 0;
  const step = (seconds) => {
    for (let i = 0; i < Math.ceil(seconds * 60); i++) {
      t += 1 / 60;
      for (const [id, c] of game.activeFishingCycles)
        game.updateFishing(id, c.id, t);
      seating.tick(t, 1 / 60);
      for (const a of actors.values()) {
        const surface = navigationSurface(a.pos.x, a.pos.z);
        if (!surface || Math.abs(a.pos.y - surface.y) >= 0.055)
          assert.fail(
            `feet on surface ${a.p.id} ${JSON.stringify(a.pos)} ${surface?.y}`,
          );
      }
    }
  };
  return { game, actors, seating, step, now: () => t };
}
assert.equal(migrateUpperSlots().slots, 8);
assert.equal(migrateUpperSlots({ slots: 3 }).slots, 8);
assert.equal(migrateUpperSlots({ slots: 3, slotsCustomized: true }).slots, 3);
assert.equal(migrateUpperSlots({ slots: 6 }).slots, 6);
assert.equal(migrateUpperSlots({ slots: 3, seatingConfigVersion: 1 }).slots, 3);
for (const eligible of [0, 2]) {
  const room = fixture(60, {
    players: players(60).map((p, i) => ({
      ...p,
      score: i < eligible ? 2000 : 0,
    })),
  });
  assert.equal(room.seating.occupancy().used, eligible);
  assert.equal(room.seating.occupancy().free, 8 - eligible);
  assert.equal(
    [...room.seating.states.values()].filter(
      (s) => room.seating.seat(s.currentSeatId).zone === "LOWER_RIVER",
    ).length,
    60 - eligible,
  );
  room.step(1);
  assert.ok([...room.seating.states.values()].every((s) => !s.wantsMove));
}
assert.equal(
  fishingSeats().filter((s) => s.zone === "UPPER_WATERFALL").length,
  8,
);
for (let row = 0; row < 3; row++)
  assert.ok(
    Math.abs(
      Math.abs(fishingSeats()[row * 2].z - fishingSeats()[(row + 1) * 2].z) -
        UPPER.seatSpacing,
    ) < 1e-9,
  );
const f = fixture(),
  { game, actors, seating, step } = f;
assert.equal(seating.occupancy().used, 8);
assert.equal(
  new Set([...seating.states.values()].map((s) => s.currentSeatId)).size,
  60,
);
const old = new Map(
  [...seating.states].map(([id, s]) => [id, s.currentSeatId]),
);
game.points(5, 1500);
step(3);
assert.deepEqual(
  [...seating.states].map(([id, s]) => [id, s.currentSeatId]),
  [...old],
);
assert.equal(
  seating.assignmentPasses,
  1,
  "rank changes within a zone must not reassign",
);
const big = game.beginFishing(7, FISH[5], f.now());
assert.ok(big);
game.points(8, 30000); // 8 displaces old eighth, who must finish the cycle.
step(2);
assert.equal(seating.states.get(7).currentSeatId, old.get(7));
assert.ok(game.bigFishLocked);
assert.ok(seating.states.get(8).targetSeatId);
const waitingCatch = game.beginFishing(8, FISH[0], f.now());
assert.ok(
  waitingCatch,
  "a stationary lower angler can keep fishing while the landing is occupied",
);
assert.equal(
  waitingCatch.zoneSnapshot,
  "LOWER_RIVER",
  "rank alone never grants upper odds",
);
step(8);
assert.equal(game.bigFishLocked, false);
step(100);
assert.equal(seating.states.get(8).status, "seated");
assert.equal(actors.get(8).actualZone, "UPPER_WATERFALL");
assert.equal(actors.get(7).actualZone, "LOWER_RIVER");
for (const id of [0, 1, 2, 3, 4, 5, 6])
  assert.equal(seating.states.get(id).currentSeatId, old.get(id));
function invariant(s) {
  const claimed = new Set(),
    reserved = new Set();
  for (const seat of s.seats.values()) {
    if (seat.ownerId !== null) {
      assert.ok(!claimed.has(seat.ownerId));
      claimed.add(seat.ownerId);
      assert.equal(s.states.get(seat.ownerId).currentSeatId, seat.id);
    }
    if (seat.reservedBy !== null) {
      assert.ok(!reserved.has(seat.reservedBy));
      reserved.add(seat.reservedBy);
      assert.equal(s.states.get(seat.reservedBy).targetSeatId, seat.id);
    }
  }
}
invariant(seating);
// Lose entitlement before departure; then churn it while on the stairs.
const c = fixture();
c.game.points(8, 30000);
c.step(0.6);
c.game.points(8, -30000);
c.step(3);
assert.equal(c.seating.states.get(8).currentSeatId, "lower-0");
assert.equal(c.seating.states.get(7).currentSeatId, "upper-7");
c.game.points(8, 30000);
c.step(10);
c.game.points(8, -30000);
c.step(100);
invariant(c.seating);
assert.ok([...c.seating.states.values()].every((s) => s.status === "seated"));
assert.equal(c.actors.get(8).actualZone, "LOWER_RIVER");
c.game.slots = 2;
c.game.slotsCustomized = true;
c.game.recalculate();
c.step(400);
invariant(c.seating);
assert.equal(c.seating.occupancy().used, 2);
assert.ok([...c.seating.states.values()].every((s) => s.status === "seated"));
c.seating.reset(0);
invariant(c.seating);
assert.equal(
  [...c.seating.seats.values()].filter((s) => s.reservedBy !== null).length,
  0,
);
assert.equal(c.seating.stairs.size, 0);
const saved = new FishingGame(JSON.parse(JSON.stringify(game.serialize())));
assert.equal(saved.slots, 8);
assert.equal(
  saved.players.find((p) => p.id === 8).seatId,
  seating.states.get(8).currentSeatId,
);
assert.equal(
  saved.players.find((p) => p.id === 7).fishingXP,
  game.players.find((p) => p.id === 7).fishingXP,
);
console.log(
  "Passed 60 fixed seats, eight upper bays, rank stability, deferred big-fish demotion/lock, reservation uniqueness, route reversal, slot reduction, restart, persistence and default/custom-slot migration.",
);

const lost = fixture();
lost.game.points(8, 30000);
lost.step(2);
lost.game.players = lost.game.players.filter((p) => p.id !== 8);
lost.actors.delete(8);
lost.game.recalculate();
lost.step(4);
assert.ok(!lost.seating.states.has(8));
assert.ok(
  [...lost.seating.seats.values()].every(
    (s) => s.ownerId !== 8 && s.reservedBy !== 8,
  ),
);
lost.step(200);
invariant(lost.seating);
const cancel = fixture();
cancel.game.points(8, 30000);
cancel.step(7);
cancel.seating.cancelRoute(7, cancel.now());
cancel.step(250);
assert.ok(
  [...cancel.seating.states.values()].every((s) => s.status === "seated"),
);
assert.equal(cancel.seating.stairs.size, 0);
assert.ok(
  [...cancel.seating.states.values()].every(
    (s) => s.corridor === null || s.corridor === undefined,
  ),
);
const regain = fixture(60, {
  players: Array.from({ length: 60 }, (_, id) => ({
    id,
    name: "P " + id,
    score: id < 8 ? 2000 - id * 10 : 0,
    catches: [],
  })),
});
const ongoing = regain.game.beginFishing(7, FISH[5], 0);
regain.game.points(8, 1950);
regain.step(180);
assert.ok(
  [...regain.seating.states.values()].every((s) => s.status === "seated"),
);
invariant(regain.seating);
assert.equal(ongoing.zoneSnapshot, "UPPER_WATERFALL");
console.log(
  "Passed exact stair/deck foot surfaces throughout transfers, deletion cleanup, route cancellation and regained entitlement retargeting.",
);

const few = fixture(12);
const home = few.seating.states.get(8).currentSeatId;
few.game.points(8, 30000);
few.step(1.4);
few.game.points(8, -30000);
few.step(160);
assert.equal(
  few.seating.states.get(8).currentSeatId,
  home,
  "return to owned lower bay when eligibility is regained before departure",
);

const replace = fixture(12);
replace.game.players = replace.game.players.filter((p) => p.id !== 11);
replace.actors.delete(11);
const guest = replace.game.addPlayer("Replacement");
replace.actors.set(guest.id, {
  p: guest,
  pos: { x: 0, y: 0, z: 0 },
  target: { x: 0, y: 0, z: 0 },
  route: [],
  group: { position: { copy() {} }, parent: true },
});
replace.step(6);
assert.ok(!replace.seating.states.has(11));
assert.ok(replace.seating.ready(guest.id));

const inTransit = fixture(12);
inTransit.game.points(0, -999999);
inTransit.step(5);
const preserved = new Map(
  inTransit.game.players.filter((p) => p.seatId).map((p) => [p.id, p.seatId]),
);
const resumed = fixture(
  12,
  JSON.parse(JSON.stringify(inTransit.game.serialize())),
);
for (const [id, seat] of preserved)
  assert.equal(
    resumed.seating.states.get(id).currentSeatId,
    seat,
    "a traveler cannot steal another player saved bay during reload",
  );
inTransit.seating.reset(0);
for (const [id, seat] of preserved)
  assert.equal(inTransit.seating.states.get(id).currentSeatId, seat);

const joined = fixture(12);
const previousSeats = new Map(
  [...joined.seating.states].map(([id, s]) => [id, s.currentSeatId]),
);
const newcomer = joined.game.addPlayer("New join");
joined.actors.set(newcomer.id, {
  p: newcomer,
  pos: { x: 0, y: 0, z: 0 },
  target: { x: 0, y: 0, z: 0 },
  route: [],
  group: { position: { copy() {} }, parent: true },
});
joined.step(4);
assert.ok(
  joined.seating.ready(newcomer.id),
  "new reservation must enter the movement admission queue",
);
for (const [id, seat] of previousSeats)
  assert.equal(joined.seating.states.get(id).currentSeatId, seat);
const firstCatch = joined.game.beginFishing(newcomer.id, FISH[0], joined.now());
assert.ok(firstCatch);
joined.step(9.1);
assert.equal(newcomer.score, FISH[0].points);

const synchronous = fixture(60, {
  players: Array.from({ length: 60 }, (_, id) => ({
    id,
    name: "P " + id,
    score: id < 8 ? 2000 - id * 10 : 0,
    catches: [],
  })),
});
synchronous.game.beginFishing(7, FISH[5], 0);
synchronous.game.points(8, 5000);
synchronous.step(220);
assert.equal(synchronous.seating.states.get(7).currentSeatId, "upper-7");
assert.equal(synchronous.seating.states.get(8).currentSeatId, "upper-6");
assert.equal(synchronous.actors.get(6).actualZone, "LOWER_RIVER");
assert.ok(
  [...synchronous.seating.seats.values()].every((s) => s.reservedBy === null),
);

const leave = fixture(12);
leave.game.me = 0;
leave.game.beginFishing(0, FISH[17], 0);
assert.ok(leave.game.bigFishLocked);
assert.equal(leave.game.removePlayer(0), true);
assert.equal(leave.game.bigFishLocked, false);
assert.equal(leave.game.me, null);
leave.step(0.1);
assert.ok(!leave.seating.states.has(0));
assert.ok(
  [...leave.seating.seats.values()].every(
    (s) => s.ownerId !== 0 && s.reservedBy !== 0,
  ),
);
assert.equal(leave.game.players[0].rank, 1);
