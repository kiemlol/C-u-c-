import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "three";
import {
  createPaperWater,
  PAPER_WATER,
  waterfallPoint,
} from "../paper-water.js";
import { UPPER, riverX } from "../world-config.js";
import { waterFishingTrace } from "./water-fishing-fixture.js";

const make = () =>
  createPaperWater({ H: { scene: new THREE.Scene() }, rx: riverX });
const water = make(),
  geometryIds = new Set(),
  materialIds = new Set();
let meshes = 0;
water.root.traverse((o) => {
  if (o.isMesh) {
    meshes++;
    geometryIds.add(o.geometry.uuid);
    materialIds.add(o.material.uuid);
    assert.ok(!o.material.transparent && o.material.opacity === 1);
  }
});
assert.equal(meshes, 6);
assert.equal(geometryIds.size, 6);
assert.equal(materialIds.size, 1);
assert.ok(water.material.isMeshLambertMaterial);
assert.equal(water.material.envMap, null);
const positions = water.river.positions,
  normal = water.river.normals,
  dropMatrix = water.drops.instanceMatrix.array;
const originalRandom = Math.random;
Math.random = () => {
  throw Error("Water update must not draw random values");
};
try {
  water.update(7.25);
  water.emit(0, 0.12, 20, 1.3);
  water.update(7.7);
} finally {
  Math.random = originalRandom;
}
assert.equal(water.river.positions, positions);
assert.equal(water.river.normals, normal);
assert.equal(water.drops.instanceMatrix.array, dropMatrix);
assert.ok([...positions, ...normal].every(Number.isFinite));
assert.ok(normal.some((n) => Math.abs(n) > 0.5));
// Paper cores must face the same way as their lighting normals on every face.
const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
  edge = new THREE.Vector3(), cross = new THREE.Vector3(), faceNormal = new THREE.Vector3();
for (let face = 0; face < 4; face++) {
  const triangle = (6 * 4 + face) * 6;
  for (let corner = 0; corner < 3; corner++)
    v[corner].fromArray(positions, water.river.geometry.index.array[triangle + corner] * 3);
  edge.subVectors(v[1], v[0]);
  cross.subVectors(v[2], v[0]);
  cross.crossVectors(edge, cross);
  faceNormal.fromArray(normal, water.river.geometry.index.array[triangle] * 3);
  assert.ok(cross.dot(faceNormal) > 0, "paper face winding matches normals");
}
for (let i = 0; i < water.slips.length; i++)
  for (let j = 0; j <= water.river.segments; j++) {
    const at = (i * 3 * water.river.stride + j * 8) * 3,
      x = positions[at],
      y = positions[at + 1],
      z = positions[at + 2],
      upper = water.slips[i].upper;
    assert.ok(Math.abs(x - (upper ? 0 : riverX(z))) < 3.5);
    assert.ok(
      z >= (upper ? UPPER.back : -13) && z <= (upper ? UPPER.front : 230),
    );
    assert.ok(upper ? y > 6.2 && y < 6.5 : y > 0.02 && y < 0.25);
  }
for (let at = 0; at < water.falls.positions.length; at += 3) {
  assert.ok(
    water.falls.positions[at] >= PAPER_WATER.fallLeft - 1e-6 &&
      water.falls.positions[at] <= PAPER_WATER.fallRight + 1e-6,
  );
}
const top = {},
  bottom = {};
waterfallPoint(0, top);
waterfallPoint(1, bottom);
const lip = {};
waterfallPoint(0.23, lip);
assert.ok(Math.abs(lip.z - PAPER_WATER.lipZ) < 1e-8, "curl begins at existing lip");
assert.equal(top.y, 6.32);
assert.ok(Math.abs(bottom.y - 0.13) < 1e-8);
assert.ok(top.z < -15.3 && bottom.z > -15.3);
for (const u of [0.23, 0.36, 0.86]) {
  const a = {},
    b = {};
  waterfallPoint(u - 1e-8, a);
  waterfallPoint(u + 1e-8, b);
  assert.ok(Math.hypot(a.y - b.y, a.z - b.z) < 1e-5, "continuous lip/fall/toe");
}

const traces = [30, 60, 120].map((fps) => {
  const w = make();
  for (let i = 0; i <= fps * 3; i++) {
    w.update(i / fps);
    if (i === fps) w.emit(1, 0.12, 30, 1.2);
  }
  return w;
});
for (const w of traces) {
  assert.deepEqual(w.river.positions, traces[0].river.positions);
  assert.deepEqual(w.falls.positions, traces[0].falls.positions);
  assert.deepEqual(
    w.foam.instanceMatrix.array,
    traces[0].foam.instanceMatrix.array,
  );
  assert.deepEqual(w.rings.positions, traces[0].rings.positions);
}
// Wraps have zero visible paper area, not a full-size card teleport.
const w = make(),
  slip = w.slips[0],
  span = UPPER.front - 2.5 - (UPPER.back + 2.5),
  wrap = span / slip.speed;
function area() {
  let sum = 0;
  const p = w.river.positions;
  for (let j = 0; j < w.river.segments; j++) {
    const a = j * 8 * 3,
      b = (j + 1) * 8 * 3;
    sum +=
      Math.hypot(p[a] - p[a + 3], p[a + 1] - p[a + 4], p[a + 2] - p[a + 5]) *
      Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]);
  }
  return sum;
}
w.update(wrap - 1e-5);
assert.ok(area() < 1e-7);
w.update(wrap + 1e-5);
assert.ok(area() < 1e-7);
for (let i = 0; i < PAPER_WATER.poolSize; i++)
  assert.ok(w.emit(0, 0.12, 10, 1));
assert.equal(w.emit(0, 0.12, 10), false);
w.update(wrap + 2);
assert.ok(w.pool.every((r) => !r.on));
assert.ok(w.emit(0, 0.12, 10, 1));
const ids = [];
w.root.traverse((o) => {
  if (o.isMesh) ids.push([o.uuid, o.geometry.uuid, o.material.uuid]);
});
for (let i = 0; i < 120; i++) w.update(wrap + 2 + i / 30);
const after = [];
w.root.traverse((o) => {
  if (o.isMesh) after.push([o.uuid, o.geometry.uuid, o.material.uuid]);
});
assert.deepEqual(after, ids);
w.reset();
assert.ok(w.pool.every((r) => !r.on));

const baseline = JSON.parse(
  fs.readFileSync(
    new URL("./fixtures/water-trigger-baseline.json", import.meta.url),
    "utf8",
  ),
);
for (const outcome of ["SUCCESS", "MISSED", "LINE_BREAK"])
  assert.deepEqual(
    waterFishingTrace(outcome),
    baseline.cases[outcome],
    outcome +
      " trigger times, coordinates, score, XP, RNG and lock must remain identical",
  );
console.log(
  "Passed matte shared paper material, bounded river/fall geometry, continuous lip/toe and invisible wraps, 30/60/120 FPS, pooled/reused effects and original SUCCESS/MISSED/LINE_BREAK splash timings/gameplay.",
);
