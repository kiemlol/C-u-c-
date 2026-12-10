export const ROOM_CAPACITY = 60;
export const RIVER_END = 230;
export const GROUND_END = 290;
export const UPPER_MAX_SEATS = 8;
// The restored treeline occupies the strip outside the circulation lanes.
// Waiting anglers stand behind it, rather than inside the tree crowns.
export const LOWER_HOLD_OFFSET = 22;
export const UPPER = {
  front: -15.3,
  back: -54.5,
  height: 6.3,
  halfWidth: 16.2,
  waterHalf: 5.2,
  seatX: 6.5,
  firstSeatZ: -22.5,
  seatSpacing: 7.8,
  bridgeZ: -51,
  stairBottomZ: -9,
  stairTopZ: -20.9,
  upLane: 10,
  downLane: 13.5,
  stairCenter: 11.75,
  stairWidth: 6.6,
  stairRail: 15.75,
};
export const RIVER_START = UPPER.back;
export const upperSeatZ = (index) =>
  UPPER.firstSeatZ - Math.floor(index / 2) * UPPER.seatSpacing;
export const riverX = (z) =>
  z < UPPER.front
    ? 0
    : Math.sin(z * 0.13) * 2.3 + Math.sin(z * 0.28 + 0.5) * 0.8 + 1.4;
export function fishingSeats() {
  return Array.from({ length: UPPER_MAX_SEATS + ROOM_CAPACITY }, (_, i) => {
    const upper = i < UPPER_MAX_SEATS,
      index = upper ? i : i - UPPER_MAX_SEATS,
      side = index % 2 ? 1 : -1,
      z = upper ? upperSeatZ(index) : -8 + Math.floor(index / 2) * 6.4;
    return {
      id: (upper ? "upper-" : "lower-") + index,
      index,
      zone: upper ? "UPPER_WATERFALL" : "LOWER_RIVER",
      side,
      x: upper ? side * UPPER.seatX : riverX(z) + side * 6.2,
      y: upper ? UPPER.height : 0.08,
      z,
      ownerId: null,
      reservedBy: null,
    };
  });
}
export function migrateUpperSlots(saved) {
  const n = saved?.slots,
    custom =
      saved?.slotsCustomized === true ||
      (Number.isInteger(n) && n !== 3 && !saved?.seatingConfigVersion);
  return {
    slots:
      Number.isInteger(n) && (saved?.seatingConfigVersion || custom)
        ? Math.min(8, Math.max(1, n))
        : 8,
    slotsCustomized: custom,
  };
}

// Exact navigation surface of the printed construction (the front panel has open stair wells).
export function navigationSurface(x, z) {
  const ax = Math.abs(x);
  if (
    z >= UPPER.stairTopZ &&
    z <= UPPER.stairBottomZ &&
    ax >= UPPER.stairCenter - UPPER.stairWidth / 2 &&
    ax <= UPPER.stairCenter + UPPER.stairWidth / 2
  )
    return {
      y:
        0.08 +
        ((UPPER.stairBottomZ - z) / (UPPER.stairBottomZ - UPPER.stairTopZ)) *
          (UPPER.height - 0.08),
      kind: "stair",
    };
  if (
    z >= UPPER.back &&
    z <= UPPER.front &&
    (ax <= UPPER.halfWidth ||
      (ax <= 18.2 &&
        [0, 1, 2].some(
          (i) =>
            Math.abs(z - (UPPER.firstSeatZ - UPPER.seatSpacing * (i + 0.5))) <
            2.4,
        ))) &&
    (ax >= 5.2 || Math.abs(z - UPPER.bridgeZ) <= 1.7)
  )
    return { y: UPPER.height, kind: "upper" };
  if (
    z >= UPPER.stairBottomZ &&
    z <= GROUND_END &&
    Math.abs(x - riverX(z)) >= 5.2
  )
    return { y: 0.08, kind: "lower" };
  return null;
}
