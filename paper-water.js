import * as THREE from "three";
import { paperMaterial } from "./vendor/lib/paperkit-3d.js";
import { UPPER, RIVER_END } from "./world-config.js";

/* PAPER SPEC: matte jade/blue/ivory cut ribbons, three lifted paper laminations,
   dark cut cores (0.018–0.03 units), sparse curved river slips and a continuous
   rolled lip at the EXISTING waterfall. Analytic travelling creases, pooled broken
   paper arcs and ballistic paper droplets. No reflection, liquid simulation or RNG. */
export const PAPER_WATER = {
  lowerCount: 72,
  upperCount: 14,
  poolSize: 33,
  rippleSeconds: 1.1,
  fallLeft: -2.9,
  fallRight: 2.58,
  lipZ: -15.3,
  topY: 6.3,
  toeZ: -13.6,
};
const TAU = Math.PI * 2,
  clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
  smooth = (n) => {
    n = clamp(n);
    return n * n * (3 - 2 * n);
  },
  fract = (n) => n - Math.floor(n);
const rgb = (hex) => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};
const INKS = ["#367e7e", "#4b9795", "#6ca9a1", "#accebc", "#ebe7ce"].map(rgb);
const RIVER_WIDTH = [1, 0.67, 0.25],
  FALL_WIDTH = [1, 0.68, 0.27],
  RIPPLE_WIDTH = [1, 0.58];
const smoothWindow = (u, edge) => smooth(u / edge) * smooth((1 - u) / edge);

// Every strip has distinct top/back/core vertices. Indices, UVs and ink colors are
// immutable; only the small position/normal buffers are rewritten in place.
class PaperRibbonBatch {
  constructor(name, count, layers, segments, material) {
    this.count = count;
    this.layers = layers;
    this.segments = segments;
    this.stride = (segments + 1) * 8;
    const vertices = count * layers * this.stride;
    this.positions = new Float32Array(vertices * 3);
    this.normals = new Float32Array(vertices * 3);
    this.colors = new Float32Array(vertices * 3);
    const uv = new Float32Array(vertices * 2),
      index = [];
    for (let piece = 0; piece < count * layers; piece++) {
      const base = piece * this.stride;
      for (let j = 0; j <= segments; j++)
        for (let k = 0; k < 8; k++) {
          const v = base + j * 8 + k;
          uv[v * 2] = k % 2;
          uv[v * 2 + 1] = (j / segments) * 3;
        }
      for (let j = 0; j < segments; j++) {
        const a = base + j * 8,
          b = a + 8;
        for (const [l, r] of [
          [0, 1],
          [3, 2],
          [5, 4],
          [6, 7],
        ])
          index.push(a + l, b + l, a + r, a + r, b + l, b + r);
      }
      for (const j of [0, segments]) {
        const a = base + j * 8;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.positions, 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    );
    this.geometry.setAttribute(
      "normal",
      new THREE.BufferAttribute(this.normals, 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    );
    this.geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(this.colors, 3),
    );
    this.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    this.geometry.setIndex(index);
    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.name = name;
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
  }
  ink(slot, layer, color) {
    const offset = (slot * this.layers + layer) * this.stride;
    for (let j = 0; j <= this.segments; j++)
      for (let k = 0; k < 8; k++) {
        const at = (offset + j * 8 + k) * 3,
          shade = k < 2 ? 1 : k < 4 ? 0.84 : 0.66;
        for (let c = 0; c < 3; c++) this.colors[at + c] = color[c] * shade;
      }
  }
  station(slot, layer, j, x, y, z, wx, wz, nx, ny, nz, half, thickness) {
    const base = ((slot * this.layers + layer) * this.stride + j * 8) * 3,
      p = this.positions,
      n = this.normals;
    for (let k = 0; k < 8; k++) {
      const side = k === 0 || k === 2 || k === 4 || k === 5 ? -1 : 1,
        bottom = k === 2 || k === 3 || k === 5 || k === 7;
      const at = base + k * 3,
        depth = bottom ? thickness : 0;
      p[at] = x + wx * half * side - nx * depth;
      p[at + 1] = y - ny * depth;
      p[at + 2] = z + wz * half * side - nz * depth;
      if (k < 4) {
        const f = bottom ? -1 : 1;
        n[at] = nx * f;
        n[at + 1] = ny * f;
        n[at + 2] = nz * f;
      } else {
        n[at] = wx * side;
        n[at + 1] = 0;
        n[at + 2] = wz * side;
      }
    }
  }
  clear(slot) {
    const from = slot * this.layers * this.stride * 3;
    this.positions.fill(0, from, from + this.layers * this.stride * 3);
  }
  flush() {
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }
}

// The lip is still at z=-15.3, y=6.3. The upper overlap and toe sit ON existing
// water, not on a relocated waterfall or a resized river.
export function waterfallPoint(u, out) {
  let y, z, dy, dz;
  if (u < 0.23) {
    const q = u / 0.23;
    y = 6.32;
    z = -18.25 + 2.95 * q;
    dy = 0;
    dz = 2.95 / 0.23;
  } else if (u < 0.36) {
    const q = (u - 0.23) / 0.13,
      a = (q * Math.PI) / 2;
    y = 6.32 - 0.88 * (1 - Math.cos(a));
    z = PAPER_WATER.lipZ + 0.25 * Math.sin(a);
    dy = (-0.88 * Math.sin(a) * Math.PI) / 2 / 0.13;
    dz = (0.25 * Math.cos(a) * Math.PI) / 2 / 0.13;
  } else if (u < 0.86) {
    const q = (u - 0.36) / 0.5;
    y = 5.44 - 4.69 * q;
    z = -15.05 + 0.045 * Math.sin(q * Math.PI);
    dy = -4.69 / 0.5;
    dz = (0.045 * Math.PI * Math.cos(q * Math.PI)) / 0.5;
  } else {
    const q = (u - 0.86) / 0.14,
      a = (q * Math.PI) / 2;
    y = 0.75 - 0.62 * Math.sin(a);
    z = -15.05 + 1.75 * (1 - Math.cos(a));
    dy = (-0.62 * Math.cos(a) * Math.PI) / 2 / 0.14;
    dz = (1.75 * Math.sin(a) * Math.PI) / 2 / 0.14;
  }
  const inv = 1 / Math.max(1e-8, Math.hypot(dy, dz));
  out.y = y;
  out.z = z;
  out.ny = dz * inv;
  out.nz = -dy * inv;
  return out;
}

function whiteGeometry(geometry, upAxis) {
  const normal = geometry.attributes.normal,
    colors = new Float32Array(normal.count * 3);
  for (let i = 0; i < normal.count; i++) {
    const v = upAxis === "y" ? normal.getY(i) : normal.getZ(i),
      shade = v > 0.5 ? 1 : v < -0.5 ? 0.84 : 0.67;
    colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = shade;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}
function foamGeometry() {
  const shape = new THREE.Shape();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU,
      r = 1 + 0.13 * Math.sin(a * 5 + 0.4) + 0.06 * Math.cos(a * 9);
    const x = Math.cos(a) * 0.8 * r,
      y = Math.sin(a) * 0.44 * r;
    if (i) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: false,
    curveSegments: 1,
    steps: 1,
  });
  g.rotateX(-Math.PI / 2);
  return whiteGeometry(g, "y");
}
function dropletGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.4, 0.12, -0.3, 0.52, 0, 1);
  shape.bezierCurveTo(0.13, 0.62, 0.45, 0.16, 0, 0);
  return whiteGeometry(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.032,
      bevelEnabled: false,
      curveSegments: 4,
      steps: 1,
    }),
    "z",
  );
}

export function createPaperWater({ H, rx }) {
  const root = new THREE.Group();
  root.name = "paper-water-effects";
  H.scene.add(root);
  const material = paperMaterial({
    map: H.paper?.map ?? null,
    normalMap: H.paper?.normalMap ?? null,
    normalScale: 0.28,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  material.name = "matte-water-paper";
  const count = PAPER_WATER.lowerCount + PAPER_WATER.upperCount;
  const river = new PaperRibbonBatch(
      "paper-river-ribbons",
      count,
      3,
      12,
      material,
    ),
    falls = new PaperRibbonBatch("paper-waterfall-ribbons", 7, 3, 40, material),
    streaks = new PaperRibbonBatch(
      "paper-waterfall-flow-curls",
      18,
      2,
      8,
      material,
    ),
    rings = new PaperRibbonBatch(
      "paper-ripple-arcs",
      PAPER_WATER.poolSize * 3,
      2,
      8,
      material,
    );
  falls.mesh.castShadow = true;
  root.add(river.mesh, falls.mesh, streaks.mesh, rings.mesh);
  const slips = Array.from({ length: count }, (_, i) => ({
    upper: i < PAPER_WATER.upperCount,
    phase: fract(i * 0.61803398875),
    lane: Math.sin(i * 7.31) * 2.25,
    length: 2.2 + (i % 7) * 0.34,
    width: 0.48 + (i % 5) * 0.085,
    speed: 1.35 + (i % 6) * 0.19,
    seed: i * 0.71,
  }));
  for (let i = 0; i < count; i++)
    for (let layer = 0; layer < 3; layer++)
      river.ink(
        i,
        layer,
        INKS[layer === 0 ? i % 2 : layer === 1 ? 2 : i % 4 === 0 ? 4 : 1],
      );
  for (let i = 0; i < 7; i++)
    for (let layer = 0; layer < 3; layer++)
      falls.ink(i, layer, INKS[[1, 2, i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2][layer]]);
  for (let i = 0; i < 18; i++)
    for (let layer = 0; layer < 2; layer++)
      streaks.ink(i, layer, INKS[layer ? i % 3 === 0 ? 4 : 3 : 2]);
  for (let i = 0; i < PAPER_WATER.poolSize * 3; i++) {
    rings.ink(i, 0, INKS[1]);
    rings.ink(i, 1, INKS[4]);
  }
  const foam = new THREE.InstancedMesh(foamGeometry(), material, 27);
  foam.name = "layered-paper-foam";
  foam.frustumCulled = false;
  foam.receiveShadow = true;
  root.add(foam);
  const drops = new THREE.InstancedMesh(
    dropletGeometry(),
    material,
    PAPER_WATER.poolSize * 6,
  );
  drops.name = "paper-splash-droplets";
  drops.frustumCulled = false;
  root.add(drops);
  const tint = new THREE.Color(),
    dummy = new THREE.Object3D(),
    point = { y: 0, z: 0, ny: 0, nz: 0 };
  for (let i = 0; i < 27; i++) {
    tint.setRGB(...INKS[[1, 3, 4][i % 3]]);
    foam.setColorAt(i, tint);
  }
  for (let i = 0; i < PAPER_WATER.poolSize * 6; i++) {
    tint.setRGB(...INKS[i % 3 === 0 ? 2 : 4]);
    drops.setColorAt(i, tint);
  }
  foam.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const pool = Array.from({ length: PAPER_WATER.poolSize }, () => ({
    on: false,
    at: 0,
    x: 0,
    y: 0,
    z: 0,
    strength: 1,
    phase: 0,
  }));
  let time = 0,
    serial = 0;

  function riverAt(t) {
    for (let i = 0; i < count; i++) {
      const r = slips[i],
        start = r.upper ? UPPER.back + 2.5 : -10.5,
        end = r.upper ? UPPER.front - 2.5 : RIVER_END - 2.5,
        span = end - start;
      const u = fract(r.phase + (t * r.speed) / span),
        center = start + u * span,
        gate = smoothWindow(u, r.upper ? 0.055 : 0.012);
      for (let layer = 0; layer < 3; layer++)
        for (let j = 0; j <= river.segments; j++) {
          const s = j / river.segments,
            v = s - 0.5,
            sz =
              center +
              v * r.length * (layer === 0 ? 1 : layer === 1 ? 0.9 : 0.74),
            z = clamp(sz, r.upper ? UPPER.back : -13, RIVER_END);
          const cx = r.upper ? 0 : rx(z),
            dx = r.upper ? 0 : (rx(z + 0.02) - rx(z - 0.02)) / 0.04,
            inv = 1 / Math.sqrt(1 + dx * dx),
            wx = inv,
            wz = -dx * inv;
          const taper = smooth(s / .15) * smooth((1 - s) / .22),
            edge =
              1 +
              0.1 * Math.sin(s * 13 + r.seed) +
              0.045 * Math.sin(s * 31 - r.seed);
          const lane =
            r.lane *
              (r.upper ? 0.68 + 0.32 * smooth((UPPER.front - z) / 5) : 1) +
            0.14 * Math.sin(s * TAU + r.seed - t * 0.65);
          const wave = 0.026 * Math.sin(s * 9 - t * 1.7 + r.seed) * taper,
            half =
              r.width *
              0.5 *
              taper *
              edge *
              gate *
              RIVER_WIDTH[layer] *
              (1 + 0.035 * Math.sin(t * 1.4 + r.seed));
          const y =
            (r.upper ? 6.315 : 0.112) +
            layer * 0.026 +
            wave * gate -
            (1 - gate) * 0.06;
          river.station(
            i,
            layer,
            j,
            cx + lane,
            y,
            z,
            wx,
            wz,
            0,
            1,
            0,
            half,
            0.018 * gate,
          );
        }
    }
    river.flush();
  }
  function fallingAt(t) {
    for (let i = 0; i < 7; i++)
      for (let layer = 0; layer < 3; layer++)
        for (let j = 0; j <= falls.segments; j++) {
          const s = j / falls.segments,
            p = waterfallPoint(s, point),
            taper = Math.sin(s * Math.PI),
            wave = Math.sin(s * 14 - t * (1.8 + i * 0.06) + i * 0.9);
          const x = -2.5 + i * 0.78 + 0.065 * wave * taper,
            offset = layer * 0.035 + 0.055 * wave * taper;
          const half = Math.min(
            0.4 *
              FALL_WIDTH[layer] *
              (1 + 0.045 * wave * taper) *
              (1 - 0.09 * Math.sin(s * 8 + i)),
            x - PAPER_WATER.fallLeft,
            PAPER_WATER.fallRight - x,
          );
          falls.station(
            i,
            layer,
            j,
            x,
            p.y + p.ny * offset,
            p.z + p.nz * offset,
            1,
            0,
            0,
            p.ny,
            p.nz,
            half * smooth(s / .085) * smooth((1-s) / .055),
            0.026,
          );
        }
    for (let i = 0; i < 18; i++) {
      const u = fract(i * 0.381966 + t * (0.43 + (i % 5) * 0.035)),
        gate = smoothWindow(u, 0.1);
      for (let layer = 0; layer < 2; layer++)
        for (let j = 0; j <= streaks.segments; j++) {
          const s = j / streaks.segments,
            q = clamp(u + (s - 0.5) * (0.09 + (i % 4) * 0.015)),
            p = waterfallPoint(q, point),
            ramp = Math.pow(Math.max(0, Math.sin(s * Math.PI)), 0.7);
          const x =
              -2.45 + (i % 9) * 0.57 + 0.07 * Math.sin(q * 16 - t * 2 + i),
            offset = 0.108 + layer * 0.022;
          streaks.station(
            i,
            layer,
            j,
            x,
            p.y + p.ny * offset,
            p.z + p.nz * offset,
            1,
            0,
            0,
            p.ny,
            p.nz,
            (layer ? 0.065 : 0.12) * ramp * gate,
            0.018 * gate,
          );
        }
    }
    falls.flush();
    streaks.flush();
  }
  function foamAt(t) {
    for (let i = 0; i < 9; i++)
      for (let layer = 0; layer < 3; layer++) {
        const u = fract(
            i * 0.618 + t * (0.36 + (i % 3) * 0.025) - layer * 0.14,
          ),
          pulse = Math.sin(u * Math.PI) ** 2;
        const scale =
          layer === 0
            ? 0.86 + 0.08 * Math.sin(t * 1.6 + i)
            : (0.55 + 0.16 * layer) * pulse;
        dummy.position.set(
          -3 + i * 0.8,
          0.125 +
            layer * 0.033 +
            (0.025 + 0.008 * layer) * Math.sin(t * 1.7 + i),
          -13.8 + Math.sin(i) * 0.35 + layer * 0.07,
        );
        dummy.rotation.set(
          0.025 * Math.sin(t + i),
          0.12 * Math.sin(t * 0.6 + i),
          0.03 * Math.cos(t * 1.2 + i),
        );
        dummy.scale.set(
          scale * (1 + 0.12 * Math.sin(t * 1.3 + i)),
          1,
          scale * 0.85,
        );
        dummy.updateMatrix();
        foam.setMatrixAt(i * 3 + layer, dummy.matrix);
      }
    foam.instanceMatrix.needsUpdate = true;
  }
  function rippleAt(slot, t) {
    const r = pool[slot],
      age = t - r.at,
      k = clamp(age / PAPER_WATER.rippleSeconds);
    const live = r.on && age >= 0 && k < 1,
      radius = (0.36 + 1.1 * k) * r.strength,
      width = (0.09 - 0.055 * k) * smooth((1 - k) / 0.35) * r.strength;
    for (let arc = 0; arc < 3; arc++)
      for (let layer = 0; layer < 2; layer++)
        for (let j = 0; j <= rings.segments; j++) {
          const s = j / rings.segments,
            a = r.phase + (arc * TAU) / 3 + s * (1.45 + arc * 0.13),
            wobble =
              1 + 0.065 * Math.sin(a * 5 + r.phase) + 0.03 * Math.sin(a * 9);
          const taper = Math.sin(Math.PI * s) ** 0.6,
            rr = radius * wobble,
            half = live ? width * RIPPLE_WIDTH[layer] * taper : 0;
          rings.station(
            slot * 3 + arc,
            layer,
            j,
            r.x + Math.cos(a) * rr,
            r.y + 0.012 + layer * 0.024,
            r.z + Math.sin(a) * rr,
            Math.cos(a),
            Math.sin(a),
            0,
            1,
            0,
            half,
            live ? 0.018 : 0,
          );
        }
    for (let j = 0; j < 6; j++) {
      const life = 0.62 + j * 0.055,
        u = clamp(age / life),
        angle = r.phase + j * 2.39996,
        travel = u * (0.55 + j * 0.12) * r.strength;
      const size =
        live && age < life
          ? (0.13 + j * 0.012) *
            r.strength *
            smooth(u / 0.1) *
            smooth((1 - u) / 0.3)
          : 0;
      dummy.position.set(
        r.x + Math.cos(angle) * travel,
        r.y + 4 * (0.42 + j * 0.075) * r.strength * u * (1 - u),
        r.z + Math.sin(angle) * travel,
      );
      dummy.rotation.set(
        -0.45 + 0.2 * Math.sin(age * 6 + j),
        angle * 0.3,
        Math.sin(angle) * (0.3 + age * 1.2),
      );
      dummy.scale.set(size, size * (1 + 0.07 * Math.sin(age * 9 + j)), size);
      dummy.updateMatrix();
      drops.setMatrixAt(slot * 6 + j, dummy.matrix);
    }
    if (k >= 1) r.on = false;
  }
  function update(t) {
    time = t;
    riverAt(t);
    fallingAt(t);
    foamAt(t);
    for (let i = 0; i < pool.length; i++) if (pool[i].on) rippleAt(i, t);
    rings.flush();
    drops.instanceMatrix.needsUpdate = true;
  }
  function emit(x, y, z, strength = 1) {
    const slot = pool.findIndex((r) => !r.on);
    if (slot < 0) return false;
    const r = pool[slot];
    r.on = true;
    r.at = time;
    r.x = x;
    r.y = y;
    r.z = z;
    r.strength = strength;
    r.phase = fract(x * 0.173 + z * 0.071 + serial++ * 0.618) * TAU;
    rippleAt(slot, time);
    rings.flush();
    drops.instanceMatrix.needsUpdate = true;
    return true;
  }
  function reset() {
    time = 0;
    serial = 0;
    for (let i = 0; i < pool.length; i++) {
      pool[i].on = false;
      rings.clear(i * 3);
      rings.clear(i * 3 + 1);
      rings.clear(i * 3 + 2);
      for (let j = 0; j < 6; j++) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        drops.setMatrixAt(i * 6 + j, dummy.matrix);
      }
    }
    update(0);
  }
  reset();
  return {
    root,
    material,
    river,
    falls,
    streaks,
    rings,
    foam,
    drops,
    slips,
    pool,
    update,
    emit,
    reset,
    config: PAPER_WATER,
  };
}
