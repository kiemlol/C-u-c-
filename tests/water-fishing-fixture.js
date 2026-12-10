import * as THREE from "three";
import { FishingGame, FISH } from "../game.js";
import { createRiverLife } from "../river-life.js";
import { createAnglerModel } from "../angler.js";
import { fishingPose } from "../fishing-cycle.js";
import { outcomeBalance } from "./fishing-fixtures.js";

export function waterFishingTrace(outcome) {
  const game = new FishingGame({ fishingBalance: outcomeBalance(outcome) }),
    scene = new THREE.Scene(),
    events = [];
  let now = 0;
  const H = { scene, onRestart() {} };
  const round = (n) => Math.round(n * 1e6) / 1e6;
  scene.addEventListener("childadded", ({ child }) => {
    if (child.geometry?.type !== "RingGeometry") return;
    const set = child.position.set.bind(child.position);
    child.position.set = (x, y, z) => {
      events.push([round(now), round(x), round(y), round(z)]);
      return set(x, y, z);
    };
  });
  const card = (pts, color) =>
    new THREE.Mesh(
      new THREE.ShapeGeometry(
        new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      ),
      new THREE.MeshBasicMaterial({ color }),
    );
  const ellipse = (x, y, rx, ry) =>
      Array.from({ length: 20 }, (_, i) => [
        x + Math.cos((i / 20) * Math.PI * 2) * rx,
        y + Math.sin((i / 20) * Math.PI * 2) * ry,
      ]),
    rect = (w, h) => [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
    ];
  const rx = (z) =>
    Math.sin(z * 0.13) * 2.3 + Math.sin(z * 0.28 + 0.5) * 0.8 + 1.4;
  const life = createRiverLife({ H, game, card, ellipse, rect, rx });
  if (life.waterEffects) {
    const emit = life.waterEffects.emit;
    life.waterEffects.emit = (x, y, z, strength) => {
      events.push([round(now), round(x), round(y), round(z)]);
      return emit(x, y, z, strength);
    };
  }
  const p = game.players[0],
    model = createAnglerModel({ p, card, ellipse, rect }),
    a = {
      ...model,
      p,
      pos: new THREE.Vector3(-6, 0.08, -8),
      target: new THREE.Vector3(-6, 0.08, -8),
      route: [],
      moving: false,
    };
  a.group.position.copy(a.pos);
  a.group.rotation.y = 1.12;
  scene.add(a.group);
  game.fishingContextProvider = () => ({
    position: a.pos,
    moving: false,
    exists: true,
  });
  life.start(a, 0, FISH[5]);
  for (let step = 0; step <= 12 * 60; step++) {
    now = step / 60;
    life.update(now, 1 / 60);
    a.animate(
      now,
      fishingPose(now, 0, life.rigs.get(p.id).cycle).phase,
      false,
      1.12,
    );
    life.updateActor(a, now);
  }
  return {
    events,
    player: JSON.parse(JSON.stringify(game.players.find((q) => q.id === p.id))),
    seed: game.seed,
    locked: game.bigFishLocked,
  };
}
