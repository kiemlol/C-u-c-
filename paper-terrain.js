import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { paperMaterial } from "./vendor/lib/paperkit-3d.js";
import { UPPER, GROUND_END, fishingSeats, riverX } from "./world-config.js";
/* PAPER SPEC — Sông Mơ, Enchanted Oriental ground collage.
   Five cut stocks: kraft #b2a184, light earth #d3c9ab, moss #79977c,
   olive meadow #9db58d, young grass #b7c9a0; light earth cut edges.
   Thin 0.016–0.035-unit sheets, organically different contours, 0.27-unit
   maximum decorative relief; quiet existing fibre, matte shared material.
   Existing light/camera/water/navigation/props are never changed. Upper deck
   remains its existing open Built Ground; this is its cosmetic lamination.
   QA: fixed-clock lower/upper macro + overview, original water buffers and
   all actor/prop/seat coordinates. No animation, random stream or step hook.
*/
const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  smooth = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
export const TERRAIN_INKS = [
  "#b2a184",
  "#d3c9ab",
  "#79977c",
  "#9db58d",
  "#b7c9a0",
];
const colors = TERRAIN_INKS.map((c) => new THREE.Color(c));
const seats = fishingSeats();

// Only decorative height. Does NOT register a surface or alter WalkField/SeatManager.
export function terrainClearance(x, z, upper) {
  const cx = upper ? 0 : riverX(z),
    ax = Math.abs(x - cx);
  let c = 1;
  c *= smooth((Math.abs(ax - UPPER.upLane) - 0.65) / 0.85);
  c *= smooth((Math.abs(ax - UPPER.downLane) - 0.6) / 0.8);
  if (upper) {
    c *= smooth((Math.abs(z - UPPER.bridgeZ) - 1.9) / 1);
  }
  for (const s of seats) {
    if ((s.zone === "UPPER_WATERFALL") !== upper) continue;
    const d = Math.hypot(x - s.x, z - s.z);
    c = Math.min(c, smooth((d - 1.15) / 1.25));
    // Existing lateral approaches: no new walkway, just low flush paper here.
    if (ax > 5.4 && ax < (upper ? 14.5 : 23))
      c = Math.min(c, smooth((Math.abs(z - s.z) - 0.6) / 1));
  }
  return c;
}

// Long joined die-cut banks, not rectangular tiles or parallel scaled copies.
export function bankOutline(side, upper, layer) {
  const points = [],
    n = upper ? 64 : 280,
    start = upper ? UPPER.back + 0.35 : -8.3,
    end = upper ? -21.8 : GROUND_END - 1,
    phase = side * 0.9 + layer * 0.57;
  for (const edge of [-1, 1])
    for (let j = 0; j <= n; j++) {
      const u = edge < 0 ? j / n : 1 - j / n,
        z = start + (end - start) * u;
      const envelope = Math.pow(
        Math.max(0, Math.sin(Math.PI * u)),
        upper ? 0.18 : 0.1,
      );
      let near = Math.max(
        upper ? 5.5 : 5.86,
        (upper ? 5.82 : 5.95) +
          layer * 0.14 +
          0.32 * Math.sin(z * 0.22 + phase) +
          0.16 * Math.sin(z * 0.57 - layer * 0.8),
      );
      let far =
        (upper ? 15.8 : 31.5) -
        layer * 0.68 +
        (upper ? 0.3 : 3.3) * Math.sin(z * 0.096 + phase) +
        0.65 * Math.sin(z * 0.27 + layer);
      // Top stocks are broad meandering inlays, leaving real moss/olive stock
      // visible beneath them instead of hiding the whole landscape under one fill.
      if (layer === 3)
        far = upper
          ? 14.7 + 0.4 * Math.sin(z * 0.29 + side)
          : 22 + 3.5 * Math.sin(z * 0.15 + side);
      if (layer === 4) {
        near = upper
          ? 7.1 + 0.55 * Math.sin(z * 0.33 + side)
          : 8.3 + 1.25 * Math.sin(z * 0.21 + side);
        far = upper
          ? 12.1 + 1.35 * Math.sin(z * 0.24 - side)
          : 15.7 + 2.6 * Math.sin(z * 0.17 - side);
      }
      const mid = (near + far) / 2,
        half = ((far - near) / 2) * envelope;
      points.push([(upper ? 0 : riverX(z)) + side * (mid + edge * half), z]);
    }
  return points;
}

function batch() {
  return { p: [], uv: [], c: [], regions: 0 };
}
function vertex(b, x, y, z, c, shade = 1) {
  b.p.push(x, y, z);
  b.uv.push(x / 4, z / 4);
  b.c.push(c.r * shade, c.g * shade, c.b * shade);
}
function lamina(b, outline, top, depth, color, seed = 0, columns = 0) {
  const path = outline.map((p) => new THREE.Vector2(p[0], p[1]));
  // Remove coincident tips before Earcut; prevents degenerate end triangles.
  if (!columns && path[0].distanceTo(path.at(-1)) < 1e-8) {
    path.pop();
    outline = outline.slice(0, -1);
  }
  const triangles = columns ? [] : THREE.ShapeUtils.triangulateShape(path, []),
    yy = outline.map(([x, z]) => (typeof top === "function" ? top(x, z) : top));
  function face(points, heights) {
    const tri = [0, 1, 2],
      a = points[0],
      d = points[1],
      e = points[2],
      cross = (d[0] - a[0]) * (e[1] - a[1]) - (d[1] - a[1]) * (e[0] - a[0]);
    const order = cross > 0 ? [tri[0], tri[2], tri[1]] : tri;
    for (const k of order) {
      const [x, z] = points[k];
      vertex(
        b,
        x,
        heights[k],
        z,
        color,
        1 + 0.023 * Math.sin(x * 0.65 + z * 0.39 + seed),
      );
    }
    for (const k of [...order].reverse()) {
      const [x, z] = points[k];
      vertex(b, x, heights[k] - depth, z, color, 0.76);
    }
  }
  if (columns) {
    const rows = outline.length / 2 - 1;
    const at = (row, col) => {
      const a = outline[row],
        d = outline[outline.length - 1 - row],
        v = col / columns;
      return [a[0] + (d[0] - a[0]) * v, a[1]];
    };
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < columns; col++) {
        const a = at(row, col),
          d = at(row + 1, col),
          e = at(row, col + 1),
          f = at(row + 1, col + 1);
        for (const pts of [
          [a, d, e],
          [e, d, f],
        ])
          face(
            pts,
            pts.map(([x, z]) => top(x, z)),
          );
      }
  } else
    for (const tri of triangles) {
      face(
        tri.map((k) => outline[k]),
        tri.map((k) => yy[k]),
      );
    }
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length,
      a = outline[i],
      d = outline[j];
    // Kraft core + a subtle lit-side cut lip, not a white sticker halo.
    const lit = (d[1] - a[1]) * 0.8 + (a[0] - d[0]) * 0.6 > 0,
      shade = lit ? 0.87 : 0.64;
    for (const [k, dy] of [
      [i, 0],
      [j, 0],
      [i, -depth],
      [j, 0],
      [j, -depth],
      [i, -depth],
    ]) {
      const [x, z] = outline[k];
      vertex(b, x, yy[k] + dy, z, color, shade);
    }
  }
  b.regions++;
}
function petalShape(x, z, rx, rz, angle, seed, segments = 28) {
  return Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * TAU,
      r =
        1 +
        0.085 * Math.sin(a * 3 + seed) +
        0.045 * Math.sin(a * 7 - seed * 0.7),
      u = Math.cos(a) * rx * r,
      v = Math.sin(a) * rz * r;
    return [
      x + u * Math.cos(angle) - v * Math.sin(angle),
      z + u * Math.sin(angle) + v * Math.cos(angle),
    ];
  });
}
export function createPaperTerrain({ H }) {
  const root = new THREE.Group();
  root.name = "artisan-paper-terrain";
  H.scene.add(root);
  let map = H.paper?.map ?? null;
  if (H.paper?.sheet && typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 256, 256);
    g.globalAlpha = 0.22;
    g.drawImage(H.paper.sheet, 0, 0, 256, 256);
    map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
  }
  const material = paperMaterial({
    map,
    normalMap: H.paper?.normalMap ?? null,
    normalScale: 0.12,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  material.name = "artisan-matte-ground-stock";
  const batches = Array.from({ length: 6 }, batch),
    manifest = [];
  for (const upper of [false, true])
    for (const side of [-1, 1])
      for (let l = 0; l < 5; l++) {
        const outline = bankOutline(side, upper, l),
          top = (x, z) =>
            upper
              ? UPPER.height -
                0.005 -
                (4 - l) * 0.006 +
                (0.027 + l * 0.036) * terrainClearance(x, z, true)
              : 0.012 + l * 0.015;
        lamina(
          batches[l],
          outline,
          top,
          0.016,
          colors[l],
          side + l * 7,
          upper ? 14 : 0,
        );
        manifest.push({
          kind: "joined-bank",
          upper,
          side,
          layer: l,
          points: outline,
        });
      }
  // Asymmetric interlocking low relief stacks: more than a painted contour.
  for (const upper of [false, true])
    for (const side of [-1, 1]) {
      const count = upper ? 3 : 30;
      for (let i = 0; i < count; i++) {
        if (!upper && i % 7 === 3) continue;
        const z =
            (upper
              ? UPPER.firstSeatZ - UPPER.seatSpacing * (i + 0.5)
              : -4.8 + i * 6.4) +
            0.22 * Math.sin(i * 2.1 + side),
          offset = upper ? 8.15 : 8.25 + Math.sin(i * 1.7 + side) * 0.12,
          x = (upper ? 0 : riverX(z)) + side * offset,
          rx = upper ? 0.68 : 0.66 + (i % 3) * 0.065,
          rz = upper ? 1.95 : 1.4 + (i % 4) * 0.13,
          angle = side * (0.07 + 0.12 * Math.sin(i * 1.3)),
          seed = i * 2.31 + side;
        for (let l = 0; l < 5; l++) {
          const outline = [];
          for (const edge of [-1, 1])
            for (let j = 0; j <= 22; j++) {
              const u = edge < 0 ? j / 22 : 1 - j / 22,
                zz =
                  z +
                  (u - 0.5) * rz * 2 * (1 - l * 0.075) +
                  0.12 * Math.sin(seed + l),
                mid =
                  x + side * 0.22 * Math.sin(u * 5.5 + seed) + l * 0.035 * side,
                half =
                  rx *
                  (1 - l * 0.11) *
                  Math.sin(Math.PI * u) ** 0.45 *
                  (1 + 0.18 * Math.sin(u * 9 + seed + l * 0.6));
              outline.push([mid + edge * half, zz]);
            }
          const top = (px, pz) =>
            upper
              ? UPPER.height -
                0.005 -
                (4 - l) * 0.006 +
                (0.05 + l * 0.044) * terrainClearance(px, pz, true)
              : 0.07 -
                (4 - l) * 0.004 +
                (0.01 + l * 0.043) * terrainClearance(px, pz, false);
          lamina(batches[l], outline, top, 0.028, colors[l], seed);
          manifest.push({
            kind: "relief",
            upper,
            side,
            layer: l,
            points: outline,
          });
        }
      }
    }
  // Broad, flowing meadow folds join the little crests into a continuous landscape.
  // Each is an open sinuous paper swath; it sinks flush beneath existing approaches.
  for (const side of [-1, 1])
    for (let i = 0; i < 18; i++)
      for (let l = 1; l < 5; l++) {
        const z0 = -1 + i * 15.5,
          outline = [],
          n = 24;
        for (const edge of [-1, 1])
          for (let j = 0; j <= n; j++) {
            const u = edge < 0 ? j / n : 1 - j / n,
              z = z0 + (u - 0.5) * (13.4 - l * 0.9) + 0.2 * Math.sin(i + l),
              mid =
                17.5 +
                2.9 * Math.sin(u * 5.2 + i * 1.7) +
                0.6 * Math.cos(u * 8 + i),
              width =
                (3.9 - l * 0.53) *
                Math.sin(Math.PI * u) ** 0.55 *
                (1 + 0.17 * Math.sin(u * 9 + i + l * 0.6));
            outline.push([riverX(z) + side * (mid + edge * width), z]);
          }
        const top = (x, z) =>
          0.07 -
          (4 - l) * 0.004 +
          (0.035 + l * 0.026) * terrainClearance(x, z, false);
        lamina(batches[l], outline, top, 0.025, colors[l], i, 6);
        manifest.push({
          kind: "meadow-fold",
          upper: false,
          side,
          layer: l,
          points: outline,
        });
      }
  // Surface marquetry: drifting seed-leaf/grass shapes and small moss seams.
  // Solid cut silhouettes, no line-noise, no photographic print, no new plants.
  for (const upper of [false, true])
    for (const side of [-1, 1]) {
      const n = upper ? 75 : 520;
      for (let i = 0; i < n; i++) {
        const z = upper
            ? -23.5 + ((i * 0.754877) % 1) * -29
            : -4 + ((i * 0.61803398875) % 1) * 287,
          off = upper
            ? 6.4 + ((i * 0.56984) % 1) * 8.7
            : 6.6 + ((i * 0.56984) % 1) * 20,
          x = (upper ? 0 : riverX(z)) + side * off,
          angle = i * 2.39996,
          len = 0.19 + (i % 5) * 0.045,
          w = 0.06 + (i % 3) * 0.018;
        const outline =
            i % 3 === 0
              ? [
                  [-w, -len * 0.5],
                  [-w * 1.3, len * 0.24],
                  [-w * 0.15, 0],
                  [0, len],
                  [w * 0.38, len * 0.18],
                  [w * 1.5, len * 0.55],
                  [w, len * -0.42],
                ].map(([u, v]) => [
                  x + u * Math.cos(angle) - v * Math.sin(angle),
                  z + u * Math.sin(angle) + v * Math.cos(angle),
                ])
              : petalShape(x, z, w, len, angle, i, 10),
          top = upper
            ? (px, pz) =>
                UPPER.height + 0.007 + 0.174 * terrainClearance(px, pz, true)
            : 0.079;
        lamina(
          batches[5],
          outline,
          top,
          0.009,
          colors[i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 3],
          i,
        );
        if (i % 11 === 0 && off > 7.5) {
          const patch = petalShape(
              x,
              z,
              upper ? 0.42 : 0.65 + (i % 4) * 0.18,
              upper ? 0.8 : 1.3 + (i % 3) * 0.3,
              angle,
              i * 0.8,
              28,
            ),
            patchTop = upper
              ? (px, pz) =>
                  UPPER.height - 0.001 + 0.174 * terrainClearance(px, pz, true)
              : 0.078;
          lamina(
            batches[5],
            patch,
            patchTop,
            0.012,
            colors[i % 22 === 0 ? 3 : 4],
            i,
          );
        }
      }
    }
  for (let l = 0; l < batches.length; l++) {
    const b = batches[l],
      raw = new THREE.BufferGeometry();
    raw.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3));
    raw.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
    raw.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
    const g = mergeVertices(raw);
    raw.dispose();
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, material);
    mesh.name = l < 5 ? "terrain-cut-stock-" + l : "terrain-grass-marquetry";
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.terrainLayer = l;
    root.add(mesh);
  }
  root.userData.terrain = {
    sheets: manifest.length,
    layers: 5,
    cosmetic: true,
  };
  return { root, material, manifest };
}
