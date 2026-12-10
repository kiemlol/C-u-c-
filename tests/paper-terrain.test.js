import assert from "node:assert/strict";
import * as THREE from "three";
import {
  createPaperTerrain,
  bankOutline,
  terrainClearance,
} from "../paper-terrain.js";
import { fishingSeats, UPPER, riverX } from "../world-config.js";
const scene = new THREE.Scene(),
  a = createPaperTerrain({ H: { scene } });
assert.equal(scene.children.length, 1);
assert.equal(a.root.children.length, 6);
assert.equal(new Set(a.root.children.map((m) => m.material)).size, 1);
assert.ok(
  a.material.isMeshLambertMaterial &&
    !a.material.transparent &&
    !a.material.envMap,
);
assert.ok(a.manifest.length > 300);
for (const upper of [false, true])
  for (const side of [-1, 1]) {
    const first = bankOutline(side, upper, 0),
      last = bankOutline(side, upper, 4);
    assert.notDeepEqual(first, last);
    for (const [x, z] of first)
      assert.ok(
        Math.abs(x - (upper ? 0 : riverX(z))) > (upper ? 5.16 : 5.7),
        "never cover the existing water outline",
      );
  }
for (const m of a.root.children) {
  const p = m.geometry.attributes.position,
    n = m.geometry.attributes.normal;
  assert.ok([...p.array, ...n.array].every(Number.isFinite));
  assert.ok(m.castShadow && m.receiveShadow);
  let thick = false;
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(p.getY(i) - 0.072) > 0.01) thick = true;
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    assert.ok(y < UPPER.height + 0.31 && y > -0.02);
    assert.ok(Math.abs(x - (y > 3 ? 0 : riverX(z))) > (y > 3 ? 5.16 : 5.7));
  }
  assert.ok(thick, "real extruded geometry, not a flat texture overlay");
}
a.root.updateMatrixWorld(true);
const ray = new THREE.Raycaster(),
  v = new THREE.Vector3(0, -1, 0);
function topAt(x, z) {
  ray.set(new THREE.Vector3(x, 10, z), v);
  return ray.intersectObject(a.root, true)[0]?.point.y ?? -Infinity;
}
for (const seat of fishingSeats()) {
  assert.equal(
    terrainClearance(seat.x, seat.z, seat.zone === "UPPER_WATERFALL"),
    0,
  );
  assert.ok(
    topAt(seat.x, seat.z) <= seat.y + 0.008,
    "feet stay on existing surface: " + seat.id,
  );
}
for (const z of [-46, -38, -30, -24])
  for (const x of [-13.5, -10, 10, 13.5])
    assert.ok(
      topAt(x, z) <= UPPER.height + 0.008,
      "upper circulation remains flush",
    );
for (const z of [20, 45, 80, 140])
  for (const offset of [-13.5, -10, 10, 13.5])
    assert.ok(
      topAt(riverX(z) + offset, z) <= 0.088,
      "lower circulation remains flush",
    );
for (const z of [-17, -16, -15])
  for (const x of [-13.5, -10, 10, 13.5])
    assert.equal(topAt(x, z), -Infinity, "no added sheet over stair wells");
const bump = a.manifest.find(
    (p) => p.kind === "relief" && !p.upper && p.layer === 4,
  ),
  center = bump.points.reduce(
    (sum, p) => [
      sum[0] + p[0] / bump.points.length,
      sum[1] + p[1] / bump.points.length,
    ],
    [0, 0],
  );
assert.ok(
  topAt(...center) > 0.13,
  "decorative mound has actual visible low relief",
);
assert.equal(a.root.userData.terrain.cosmetic, true);
assert.equal(scene.children.length, 1);
console.log(
  "Passed six batched matte terrain meshes, different hand-cut contours, true sheet thickness/relief, dry-bank bounds, unchanged standing planes/stair wells and all 68 seat clearances.",
);
