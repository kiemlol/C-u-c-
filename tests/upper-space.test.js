import assert from "node:assert/strict";
import * as THREE from "three";
import { createAnglerModel } from "../angler.js";
import { createFishAssetFactory } from "../fish-assets.js";
import { FISH } from "../fish-catalog.js";
import { fishingPose } from "../fishing-cycle.js";
import { UPPER, upperSeatZ } from "../world-config.js";
import { animateFishPuppet } from "../fish-puppet.js";
const card = (pts, color) =>
    new THREE.Mesh(
      new THREE.ShapeGeometry(
        new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      ),
      new THREE.MeshBasicMaterial({ color }),
    ),
  ellipse = (x, y, rx, ry) =>
    Array.from({ length: 24 }, (_, i) => [
      x + Math.cos((i / 24) * 6.283) * rx,
      y + Math.sin((i / 24) * 6.283) * ry,
    ]),
  rect = (w, h) => [
    [-w / 2, 0],
    [w / 2, 0],
    [w / 2, h],
    [-w / 2, h],
  ],
  factory = createFishAssetFactory({ card, ellipse }),
  v = new THREE.Vector3(),
  box = new THREE.Box3(),
  bodyBox = new THREE.Box3(),
  nextBox = new THREE.Box3(),
  otherBox = new THREE.Box3();
let deepest = 0,
  rigDepth = 0,
  minWaterMargin = Infinity;
for (const side of [-1, 1])
  for (const skinId of ["classic", "blood-reaper"]) {
    const yaw = -side * 1.12,
      a = createAnglerModel({ p: { id: 7, skinId }, card, ellipse, rect }),
      next = createAnglerModel({ p: { id: 6 }, card, ellipse, rect }),
      other = createAnglerModel({ p: { id: 5 }, card, ellipse, rect });
    a.group.position.set(side * UPPER.seatX, UPPER.height, 0);
    a.group.rotation.y = yaw;
    next.group.position.set(
      side * UPPER.seatX,
      UPPER.height,
      UPPER.seatSpacing,
    );
    next.group.rotation.y = yaw;
    other.group.position.set(-side * UPPER.seatX, UPPER.height, 0);
    other.group.rotation.y = -yaw;
    next.animate(1, "idle", false, yaw);
    other.animate(1, "idle", false, -yaw);
    next.group.updateMatrixWorld(true);
    other.group.updateMatrixWorld(true);
    nextBox.setFromObject(next.puppet);
    otherBox.setFromObject(other.puppet);
    for (const [rodId, rodSkin] of [
      ["bamboo", "classic"],
      ["jade", "classic"],
      ["cloud-dragon", "classic"],
      ["divine-dragon", "classic"],
      ["divine-dragon", "blood-scythe"],
    ]) {
      a.setRod(rodId, 0, rodSkin);
      for (let age = 0; age < 9; age += 0.15) {
        const p = fishingPose(age, 2.1, { spec: FISH[17], outcome: "SUCCESS" });
        a.animate(age, p.phase, false, yaw);
        a.poseRod(p, age);
        a.rodMount.current.setFlex(p.rodFlex || 0);
        a.group.updateMatrixWorld(true);
        bodyBox.setFromObject(a.puppet);
        box.setFromObject(a.rodMount.current.group);
        assert.ok(!bodyBox.intersectsBox(nextBox));
        assert.ok(!box.intersectsBox(nextBox));
        assert.ok(!box.intersectsBox(otherBox));
        rigDepth = Math.max(
          rigDepth,
          box.max.z,
          -box.min.z,
          bodyBox.max.z,
          -bodyBox.min.z,
        );
      }
    }
    for (const spec of FISH) {
      const fish = factory(spec);
      a.group.add(fish);
      for (let age = 0.1; age < 7.7; age += 0.2) {
        const p = fishingPose(age, 2.1, { spec, outcome: "SUCCESS" });
        if (!p.fish) continue;
        fish.position.set(p.x, p.y - 0.2, p.z);
        fish.scale.x = Math.abs(fish.scale.x) * (side < 0 ? -1 : 1);
        fish.rotation.set(
          -0.26,
          -yaw,
          p.phase === "display" ? 0.04 + p.roll * 0.18 : p.roll * 0.25,
        );
        animateFishPuppet(fish, age, p.phase, 2.59);
        a.group.updateMatrixWorld(true);
        box.setFromObject(fish);
        assert.ok(
          !box.intersectsBox(nextBox),
          "fish versus next bay: " + spec.name,
        );
        assert.ok(
          !box.intersectsBox(otherBox),
          "fish versus opposite angler: " + spec.name,
        );
        deepest = Math.max(deepest, box.max.z, -box.min.z);
      }
      a.group.remove(fish);
    }
    for (let seatIndex = 0; seatIndex < 8; seatIndex++)
      for (const spec of [FISH[0], FISH[17]])
        for (let age = -0.1; age < 4.5; age += 0.03) {
          const p = fishingPose(age, seatIndex * 0.3, {
            spec,
            outcome: "SUCCESS",
          });
          if (p.y > 0.2) continue;
          a.group.position.z = upperSeatZ(seatIndex);
          a.group.updateMatrixWorld(true);
          a.group.localToWorld(v.set(p.x, p.y, p.z));
          const half = Math.min(5.16, 3.12 + ((UPPER.front - v.z) * 2.04) / 4);
          minWaterMargin = Math.min(minWaterMargin, half - Math.abs(v.x));
          assert.ok(v.z >= UPPER.back && v.z <= UPPER.front);
          assert.ok(
            Math.abs(v.x) < half,
            "hook remains in upper water " +
              JSON.stringify({ seatIndex, age, x: v.x, z: v.z, half }),
          );
        }
  }
assert.ok(rigDepth + deepest < UPPER.seatSpacing * 2);
console.log(
  JSON.stringify({
    rigZExtent: rigDepth,
    fishZExtent: deepest,
    seatSpacing: UPPER.seatSpacing,
    minWaterMargin,
  }),
);
console.log(
  "Passed actual geometry clearance for both skins, all four rods/scythe, all 24 fish, all eight upper hook positions, both banks and successful tug/hoist/showcase poses.",
);
