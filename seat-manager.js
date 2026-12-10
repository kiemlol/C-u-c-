import {
  fishingSeats,
  UPPER,
  riverX,
  LOWER_HOLD_OFFSET,
} from "./world-config.js";
const upper = "UPPER_WATERFALL",
  lower = "LOWER_RIVER",
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z),
  copy = (a, b) => Object.assign(a, { x: b.x, y: b.y, z: b.z });
export const SEATING_CONFIG = {
  debounce: 1.25,
  speed: 3.2,
  clearance: 2.45,
  arrivalEase: 1.8,
};
// This layer owns actual occupancy, reservations and movement; rank only supplies eligibility.
export class SeatManager {
  constructor({
    game,
    actors,
    onMove = () => {},
    onArrive = () => {},
    config = {},
  }) {
    this.game = game;
    this.actors = actors;
    this.onMove = onMove;
    this.onArrive = onArrive;
    this.config = { ...SEATING_CONFIG, ...config };
    this.seats = new Map(fishingSeats().map((s) => [s.id, s]));
    this.states = new Map();
    this.stairs = new Map();
    this.holding = new Map();
    this.changeSerial = 0;
    this.assignmentPasses = 0;
    this.maxQueueWait = 0;
    this.trafficSerial = 0;
    this.orderSerial = -1;
    this.waitingOrder = [];
    this.revision = -1;
    this.population = -1;
    this.pendingAt = 0;
    this.initialized = false;
  }
  active(s) {
    return s.zone === lower || s.index < this.game.slots;
  }
  desired(p) {
    return p.upper ? upper : lower;
  }
  seat(id) {
    return this.seats.get(id);
  }
  available(s, id) {
    const owner = this.states.get(s.ownerId),
      ownerPlayer = this.actors.get(s.ownerId)?.p;
    return (
      this.active(s) &&
      (s.reservedBy === null || s.reservedBy === id) &&
      (s.ownerId === null ||
        s.ownerId === id ||
        (s.zone === upper &&
          owner &&
          ((ownerPlayer ? this.desired(ownerPlayer) : owner.eligibleZone) !==
            s.zone ||
            !this.active(s))))
    );
  }
  choose(state) {
    const current = this.seat(state.currentSeatId);
    if (
      current &&
      current.zone === state.eligibleZone &&
      this.active(current) &&
      (current.reservedBy === null || current.reservedBy === state.id)
    )
      return current;
    const a = this.actors.get(state.id),
      side = Math.sign(a.pos.x - (a.pos.y > 2 ? 0 : riverX(a.pos.z))) || -1;
    let best = null,
      score = Infinity;
    for (const s of this.seats.values())
      if (s.zone === state.eligibleZone && this.available(s, state.id)) {
        const value =
          (s.side === side ? 0 : 30) +
          Math.abs(s.z - a.pos.z) +
          (s.ownerId === null ? 0 : 100);
        if (value < score) {
          score = value;
          best = s;
        }
      }
    return best;
  }
  publish(st) {
    const a = this.actors.get(st.id);
    if (!a) return;
    a.currentSeatId = st.currentSeatId;
    a.targetSeatId = st.targetSeatId;
    a.actualZone = st.currentSeatId ? this.seat(st.currentSeatId).zone : null;
    a.eligibleZone = st.eligibleZone;
    a.movementState = st.status;
    a.route = st.route;
    a.moving = st.status === "walking" && st.speed > 0.025;
  }
  ready(id) {
    const s = this.states.get(id),
      a = this.actors.get(id),
      seat = this.seat(s?.currentSeatId);
    return (
      !!s &&
      !!a &&
      !!seat &&
      s.status === "seated" &&
      this.active(seat) &&
      (seat.zone === lower || a.p.upper) &&
      dist(a.pos, seat) < 0.08
    );
  }
  releaseReservation(st) {
    const seat = this.seat(st.targetSeatId);
    if (seat?.reservedBy === st.id) {
      seat.reservedBy = null;
      this.changeSerial++;
      this.dirty = true;
      this.pendingAt = 0;
    }
    st.targetSeatId = null;
    st.queuedAt = null;
  }
  releaseCurrent(st) {
    const seat = this.seat(st.currentSeatId);
    if (seat?.ownerId === st.id) {
      seat.ownerId = null;
      this.changeSerial++;
      this.dirty = true;
      this.pendingAt = 0;
    }
    st.currentSeatId = null;
    if (st.holdingId) {
      this.holding.delete(st.holdingId);
      st.holdingId = null;
    }
    const p = this.game.players.find((p) => p.id === st.id);
    if (p) delete p.seatId;
  }
  cancel(id) {
    const st = this.states.get(id);
    if (!st) return;
    this.releaseReservation(st);
    this.releaseCurrent(st);
    for (const [side, owner] of this.stairs)
      if (owner === id) this.stairs.delete(side);
    st.route.length = 0;
    if (st.parkingTo) this.holding.delete(st.parkingTo.id);
    this.states.delete(id);
    this.changeSerial++;
  }
  reset(t = 0) {
    for (const st of this.states.values()) this.releaseReservation(st);
    for (const seat of this.seats.values()) {
      seat.ownerId = null;
      seat.reservedBy = null;
    }
    this.states.clear();
    this.stairs.clear();
    this.holding.clear();
    this.initialized = false;
    this.revision = -1;
    this.sync(t, true);
    this.changeSerial++;
  }
  sync(t, immediate = false) {
    const ids = new Set(this.game.players.map((p) => p.id));
    for (const id of this.states.keys())
      if (!ids.has(id) || !this.actors.has(id)) this.cancel(id);
    if (!this.initialized) {
      this.initialized = true;
      const ordered = [...this.game.players].sort((a, b) => a.id - b.id);
      // Restore all valid claims first. A traveler without a saved seat must not
      // take a stationary player's saved bay simply because its ID sorts earlier.
      for (const p of ordered) {
        const saved = this.seat(p.seatId);
        if (saved && saved.ownerId === null) saved.ownerId = p.id;
      }
      for (const p of ordered) {
        const a = this.actors.get(p.id);
        if (!a) continue;
        const st = {
          id: p.id,
          currentSeatId: null,
          targetSeatId: null,
          eligibleZone: this.desired(p),
          status: "seated",
          route: [],
          speed: 0,
          wantsMove: false,
        };
        this.states.set(p.id, st);
        let seat = this.seat(p.seatId);
        if (!seat || seat.ownerId !== p.id)
          seat =
            [...this.seats.values()].find(
              (s) =>
                s.zone === st.eligibleZone &&
                this.active(s) &&
                s.ownerId === null,
            ) ||
            [...this.seats.values()].find(
              (s) => s.zone === lower && s.ownerId === null,
            );
        seat.ownerId = p.id;
        st.currentSeatId = seat.id;
        p.seatId = seat.id;
        copy(a.pos, seat);
        copy(a.target, seat);
        a.group?.position.copy(a.pos);
        this.publish(st);
      }
      immediate = true;
    }
    for (const p of this.game.players) {
      let st = this.states.get(p.id);
      if (!st) {
        const a = this.actors.get(p.id);
        if (!a) continue;
        st = {
          id: p.id,
          currentSeatId: null,
          targetSeatId: null,
          eligibleZone: this.desired(p),
          status: "waiting",
          route: [],
          speed: 0,
          wantsMove: true,
          newPlayer: true,
        };
        this.states.set(p.id, st);
        const free = [...this.seats.values()].filter(
            (s) =>
              s.zone === lower && s.ownerId === null && s.reservedBy === null,
          ),
          clearSpawn = free.find(
            (s) =>
              !this.corridorBusy(
                { banks: [s.side], low: s.z - 5.3, high: s.z + 5.3 },
                st.id,
              ),
          ),
          seat = clearSpawn || free[0];
        seat.reservedBy = p.id;
        this.changeSerial++;
        st.targetSeatId = seat.id;
        st.queuedAt = t;
        copy(a.pos, {
          x: clearSpawn
            ? seat.x + seat.side * 7.2
            : riverX(seat.z) + seat.side * LOWER_HOLD_OFFSET,
          y: seat.y,
          z: seat.z + 1,
        });
        copy(a.target, seat);
        immediate = true;
      }
      st.eligibleZone = this.desired(p);
      const seat = this.seat(st.currentSeatId);
      st.wantsMove =
        !seat ||
        seat.zone !== st.eligibleZone ||
        !this.active(seat) ||
        dist(this.actors.get(p.id).pos, seat) > 0.05;
      if (st.status === "walking") {
        const dest = this.seat(st.targetSeatId);
        if (!dest || dest.zone !== st.eligibleZone || !this.active(dest)) {
          if (!st.parkingTo) st.replan = true;
          this.releaseReservation(st);
        }
      } else if (!st.wantsMove) {
        this.releaseReservation(st);
        st.status = "seated";
        if (st.corridor) {
          st.corridor = null;
          this.changeSerial++;
        }
      } else if (
        st.targetSeatId &&
        (this.seat(st.targetSeatId).zone !== st.eligibleZone ||
          !this.available(this.seat(st.targetSeatId), st.id))
      )
        this.releaseReservation(st);
      this.publish(st);
    }
    this.orderSerial = -1;
    this.revision = this.game.seatingRevision;
    this.population = this.game.players.length;
    this.pendingAt = immediate ? t : t + this.config.debounce;
    this.dirty = true;
  }
  makeRoute(st, to) {
    const a = this.actors.get(st.id),
      points = [],
      from = a.pos,
      side = Math.sign(from.x - (from.y > 2 ? 0 : riverX(from.z))) || to.side;
    let level = from.y > 3 ? upper : lower,
      bank = side;
    const add = (x, y, z, tag = "lane", extra = {}) => {
      const last = points.at(-1) || from;
      if (Math.hypot(last.x - x, last.y - y, last.z - z) > 0.02)
        points.push({ x, y, z, tag, ...extra });
    };
    const lane = (s, z, zone, up) =>
      (zone === upper ? 0 : riverX(z)) +
      s * (up ? UPPER.upLane : UPPER.downLane);
    const along = (s, z, zone, up) => {
      const last = points.at(-1) || from,
        start = last.z;
      up = z < start;
      add(
        lane(s, start, zone, up),
        zone === upper ? UPPER.height : 0.08,
        start,
        "lane-change",
      );
      const steps = Math.max(1, Math.ceil(Math.abs(z - start) / 4));
      for (let i = 1; i <= steps; i++) {
        const at = start + ((z - start) * i) / steps;
        add(lane(s, at, zone, up), zone === upper ? UPPER.height : 0.08, at);
      }
    };
    const climb = (s, up) => {
      const origin = up ? lower : upper,
        end = up ? upper : lower,
        z = up ? UPPER.stairBottomZ : UPPER.stairTopZ,
        x = s * (up ? UPPER.upLane : UPPER.downLane);
      along(s, z, origin, up);
      add(x, up ? 0.08 : UPPER.height, z, "stair-entry", { stair: s });
      const exitZ = up ? UPPER.stairTopZ : UPPER.stairBottomZ;
      points.push({
        x,
        y: up ? UPPER.height : 0.08,
        z: exitZ,
        tag: "stair-slope",
        stair: s,
      });
      points.push({
        x,
        y: up ? UPPER.height : 0.08,
        z: exitZ + (up ? -3.6 : 3.6),
        tag: "stair-exit",
        stair: s,
      });
      level = end;
    };
    if (st.newPlayer && to.zone === lower && bank === to.side) {
      if (Math.abs(from.x - riverX(from.z)) > 16) {
        // An overflow spawn behind the trees enters through a gap between rows.
        const entryZ = to.z + 2.6;
        add(from.x, from.y, entryZ, "depart");
        add(riverX(entryZ) + bank * UPPER.downLane, from.y, entryZ);
        add(riverX(to.z) + bank * UPPER.downLane, from.y, to.z);
      } else add(from.x, from.y, to.z, "depart");
      add(to.x, to.y, to.z, "seat");
      return points;
    }
    // Clear the standing bay before entering the rear circulation lane.
    const goingUp = to.zone === upper && (level === lower || to.z < from.z);
    add(lane(bank, from.z, level, goingUp), from.y, from.z, "depart");
    if (bank !== to.side) {
      if (level === lower) climb(bank, true);
      const bridgeZ = UPPER.bridgeZ + (to.side < 0 ? -0.6 : 0.6);
      along(bank, bridgeZ, upper, to.side < 0);
      add(
        to.side * (to.side < 0 ? UPPER.downLane : UPPER.upLane),
        UPPER.height,
        bridgeZ,
        "bridge",
      );
      bank = to.side;
    }
    if (level !== to.zone) climb(bank, to.zone === upper);
    const last = points.at(-1) || from,
      up = to.z < last.z;
    along(bank, to.z, to.zone, up);
    add(to.x, to.y, to.z, "seat");
    return points;
  }
  reconcile(t) {
    this.assignmentPasses++;
    this.dirty = false;
    for (const st of this.states.values()) {
      if (st.status === "walking" || !st.wantsMove) continue;
      if (!st.targetSeatId) {
        const s = this.choose(st);
        if (!s) continue;
        s.reservedBy = st.id;
        st.targetSeatId = s.id;
        st.queuedAt = t;
        this.changeSerial++;
      }
      this.publish(st);
    }
    this.pendingAt = Infinity;
  }
  parkWaiting(st, t) {
    if (!st.corridor || st.parkingTo) return false;
    const a = this.actors.get(st.id),
      side = Math.sign(a.pos.x - (a.pos.y > 3 ? 0 : riverX(a.pos.z))) || -1,
      zone = a.pos.y > 3 ? upper : lower;
    let to = null,
      best = Infinity;
    for (let i = 0; i < (zone === upper ? 6 : 30); i++) {
      const z =
          zone === upper
            ? UPPER.firstSeatZ - UPPER.seatSpacing * ((i % 3) + 0.5)
            : -5.4 + i * 6.4,
        id = "hold-" + zone + "-" + side + "-" + i;
      if (
        this.holding.has(id) ||
        (zone === upper && (z < st.corridor.low || z > st.corridor.high))
      )
        continue;
      if (z < st.corridor.low || z > st.corridor.high) continue;
      const d = Math.abs(z - a.pos.z);
      if (d < best) {
        best = d;
        to = {
          id,
          side,
          zone,
          x:
            zone === upper
              ? side * (i < 3 ? UPPER.seatX : 16.5)
              : riverX(z) + side * LOWER_HOLD_OFFSET,
          y: zone === upper ? UPPER.height : 0.08,
          z,
        };
      }
    }
    if (!to) return false;
    const route = this.makeRoute(st, to);
    route.at(-1).tag = "hold";
    this.holding.set(to.id, st.id);
    st.parkingTo = to;
    st.routeDestination = to;
    st.route = route;
    st.status = "walking";
    st.speed = 0;
    st.replan = false;
    copy(a.target, to);
    this.publish(st);
    this.changeSerial++;
    return true;
  }
  corridorBusy(c, id) {
    for (const other of this.states.values()) {
      const o = other.corridor;
      if (other.id === id || !o) continue;
      if (
        c.banks.some((s) => o.banks.includes(s)) &&
        c.low < o.high &&
        c.high > o.low
      )
        return true;
    }
    return false;
  }
  begin(st, t) {
    const a = this.actors.get(st.id),
      dest = this.seat(st.targetSeatId);
    if (!dest || this.game.activeFishingCycles.has(st.id)) return;
    if (st.blockedSerial === this.changeSerial + this.trafficSerial) return;
    if (
      dest.zone === upper &&
      dest.ownerId !== null &&
      dest.ownerId !== st.id
    ) {
      this.parkWaiting(st, t);
      return;
    }
    const route = this.makeRoute(st, dest),
      sourceSide =
        Math.sign(a.pos.x - (a.pos.y > 2 ? 0 : riverX(a.pos.z))) || dest.side,
      bank = sourceSide === dest.side ? [dest.side] : [-1, 1];
    let low = a.pos.z,
      high = a.pos.z;
    for (const p of route) {
      low = Math.min(low, p.z);
      high = Math.max(high, p.z);
    }
    const corridor = {
      banks: bank,
      low: low - this.config.clearance - 1.8,
      high: high + this.config.clearance + 1.8,
    };
    if (st.corridor) {
      corridor.low = Math.min(corridor.low, st.corridor.low);
      corridor.high = Math.max(corridor.high, st.corridor.high);
      if (st.corridor.banks.length === 2) corridor.banks = [-1, 1];
    }
    if (this.corridorBusy(corridor, st.id)) {
      if (!this.parkWaiting(st, t))
        st.blockedSerial = this.changeSerial + this.trafficSerial;
      return;
    }
    st.blockedSerial = -1;
    this.maxQueueWait = Math.max(this.maxQueueWait, t - (st.queuedAt ?? t));
    st.queuedAt = null;
    st.corridor = corridor;
    st.routeDestination = dest;
    st.route = route;
    st.status = "walking";
    st.startedAt = t;
    st.speed = 0;
    st.replan = false;
    copy(a.target, dest);
    this.publish(st);
    this.changeSerial++;
    if (!st.newPlayer && dest.zone === upper) this.onMove(a, st, t);
  }

  cancelRoute(id, t = 0) {
    const st = this.states.get(id);
    if (!st) return false;
    this.releaseReservation(st);
    if (st.parkingTo) {
      st.replan = false;
      return true;
    }
    if (["stair-slope", "stair-exit"].includes(st.route[0]?.tag)) {
      st.replan = true;
      return true;
    }
    st.route.length = 0;
    st.status = "waiting";
    st.speed = 0;
    this.sync(t, true);
    return true;
  }
  shrinkCorridor(st) {
    if (!st.corridor || !st.route.length) return;
    const a = this.actors.get(st.id),
      c = st.corridor;
    let low = a.pos.z,
      high = low;
    for (const n of st.route) {
      low = Math.min(low, n.z);
      high = Math.max(high, n.z);
    }
    c.low = low - this.config.clearance - 1.8;
    c.high = high + this.config.clearance + 1.8;
    const side =
      Math.sign(a.pos.x - (a.pos.y > 3 ? 0 : riverX(a.pos.z))) ||
      st.routeDestination.side;
    c.banks = side === st.routeDestination.side ? [side] : [-1, 1];
    this.trafficSerial++;
  }
  safeReplan(st, t) {
    this.releaseReservation(st);
    st.route.length = 0;
    const seat = this.seat(st.currentSeatId);
    st.wantsMove =
      !seat ||
      seat.zone !== st.eligibleZone ||
      !this.active(seat) ||
      dist(this.actors.get(st.id).pos, seat) > 0.05;
    st.status = st.wantsMove ? "waiting" : "seated";
    if (!st.wantsMove) {
      st.corridor = null;
      this.changeSerial++;
    }
    st.speed = 0;
    st.replan = false;
    this.dirty = true;
    this.pendingAt = t;
    this.publish(st);
  }
  tick(t, dt) {
    if (
      this.revision !== this.game.seatingRevision ||
      this.population !== this.game.players.length
    )
      this.sync(t);
    if (this.dirty && t >= this.pendingAt) this.reconcile(t);
    // Oldest pending transfers get first access; completed corridor sections are released progressively.
    const order = this.changeSerial + this.trafficSerial;
    if (this.orderSerial !== order) {
      this.waitingOrder = [...this.states.values()]
        .filter((s) => s.status !== "walking" && s.wantsMove && s.targetSeatId)
        .sort((a, b) => (a.queuedAt ?? t) - (b.queuedAt ?? t) || a.id - b.id);
      this.orderSerial = order;
    }
    for (const st of this.waitingOrder)
      if (
        this.states.has(st.id) &&
        st.status !== "walking" &&
        st.wantsMove &&
        st.targetSeatId
      )
        this.begin(st, t);
    for (const st of this.states.values()) {
      const a = this.actors.get(st.id);
      if (st.status !== "walking") {
        this.publish(st);
        continue;
      }
      const node = st.route[0];
      if (st.replan && !["stair-slope", "stair-exit"].includes(node?.tag)) {
        this.safeReplan(st, t);
        continue;
      }
      if (!node) {
        this.safeReplan(st, t);
        continue;
      }
      let blocked = false;
      if (["stair-slope", "stair-exit"].includes(node.tag)) {
        const owner = this.stairs.get(node.stair);
        if (owner !== undefined && owner !== st.id) blocked = true;
        else this.stairs.set(node.stair, st.id);
      }
      if (node.tag === "seat") {
        const dest = this.seat(st.targetSeatId);
        if (
          st.replan ||
          !dest ||
          (dest.ownerId !== null && dest.ownerId !== st.id)
        )
          blocked = true;
      }
      const gap = dist(a.pos, node),
        end = st.route.length === 1,
        desired = blocked
          ? 0
          : this.config.speed *
            (end ? Math.min(1, Math.sqrt(gap / this.config.arrivalEase)) : 1);
      st.speed += (desired - st.speed) * (1 - Math.exp(-dt * 9));
      let travel = Math.min(gap, st.speed * dt);
      const k = gap > 1e-8 ? travel / gap : 1,
        nx = a.pos.x + (node.x - a.pos.x) * k,
        ny = a.pos.y + (node.y - a.pos.y) * k,
        nz = a.pos.z + (node.z - a.pos.z) * k;
      if (blocked) travel = 0;

      a.moving = travel > 0.0001;
      if (travel > 0) {
        a.travelYaw = Math.atan2(node.x - a.pos.x, node.z - a.pos.z);
        a.pos.x = nx;
        a.pos.y = ny;
        a.pos.z = nz;
      }
      if (travel === 0 && gap > 0.03) {
        st.speed = 0;
        st.waitingSince ??= t;
      } else st.waitingSince = null;
      if (gap <= travel + 0.025 && !blocked) {
        copy(a.pos, node);
        st.route.shift();
        this.shrinkCorridor(st);
        if (node.tag === "depart") this.releaseCurrent(st);
        if (node.tag === "stair-exit" && this.stairs.get(node.stair) === st.id)
          this.stairs.delete(node.stair);
        if (st.replan && node.tag !== "stair-slope") {
          this.safeReplan(st, t);
          continue;
        }
        if (node.tag === "hold") {
          st.holdingId = st.parkingTo.id;
          st.parkingTo = null;
          st.status = "waiting";
          st.corridor = null;
          st.speed = 0;
          this.changeSerial++;
          this.dirty = true;
          this.pendingAt = 0;
          this.publish(st);
          continue;
        }
        if (node.tag === "seat") {
          const seat = this.seat(st.targetSeatId);
          if (
            seat &&
            seat.reservedBy === st.id &&
            (seat.ownerId === null || seat.ownerId === st.id)
          ) {
            seat.ownerId = st.id;
            seat.reservedBy = null;
            st.currentSeatId = seat.id;
            st.targetSeatId = null;
            st.status = "seated";
            st.corridor = null;
            st.wantsMove = false;
            st.newPlayer = false;
            st.speed = 0;
            this.game.players.find((p) => p.id === st.id).seatId = seat.id;
            this.changeSerial++;
            this.dirty = true;
            this.pendingAt = 0;
            this.publish(st);
            this.onArrive(a, st, t);
          }
        }
      }
      this.publish(st);
    }
  }
  occupancy() {
    let used = 0,
      reserved = 0,
      reservedOpen = 0,
      leaving = 0;
    for (const seat of this.seats.values())
      if (seat.zone === upper) {
        if (this.active(seat)) {
          if (seat.ownerId !== null) used++;
          if (seat.reservedBy !== null) {
            reserved++;
            if (seat.ownerId === null) reservedOpen++;
          }
        } else if (seat.ownerId !== null) leaving++;
      }
    return {
      used,
      reserved,
      leaving,
      capacity: this.game.slots,
      free: this.game.slots - used - reservedOpen,
    };
  }
}
