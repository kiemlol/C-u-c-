import * as P2 from "./vendor/lib/paperkit-2d.js";

// Verbatim placement/scale recipes from scene.js at a659dba, before the upper expansion.
// The old scene consumed 14 graphics draws for mountains and 50 for the deck print
// before building these banks. A private graphics stream restores that scatter even
// though today's upper garden creates different props first. Gameplay RNG is untouched.
export function buildLegacyRiverBanks({
  H,
  C,
  base,
  rect,
  ellipse,
  popup,
  tree,
  bush,
  rock,
  makeCard,
}) {
  const rnd = P2.rng(219),
    between = (a, b) => a + rnd() * (b - a),
    nodes = [],
    rx = (z) => Math.sin(z * 0.13) * 2.3 + Math.sin(z * 0.28 + 0.5) * 0.8 + 1.4;
  for (let i = 0; i < 64; i++) rnd();
  const oak = (seed) => tree(seed, between),
    flowers = (seed) => bush(seed, true, between),
    shrub = (seed) => bush(seed, false, between),
    stone = (seed) => rock(seed, between);
  function plant(kind, seed, asset, options) {
    const h = popup(asset, options),
      node = h.group;
    node.name = "lower-legacy-" + kind;
    node.userData.garden = {
      kind,
      seed,
      x: options.x,
      z: options.z,
      scale: options.scale ?? 1,
      y: node.position.y,
      legacy: true,
      width:
        Math.max(...asset[0].map((p) => p[0])) -
        Math.min(...asset[0].map((p) => p[0])),
      height:
        Math.max(...asset[0].map((p) => p[1])) -
        Math.min(...asset[0].map((p) => p[1])),
    };
    nodes.push(node);
    return h;
  }
  // Original independent clusters: uneven spacing and full, uncompressed silhouettes.
  for (let s of [-1, 1])
    for (let j = 0; j < 24; j++) {
      let z = -25 + j * 4.8,
        x = s * between(12.8, 20) + rx(z) * 0.4;
      plant("tree", 30 + j + (s + 1) * 14, oak(30 + j + (s + 1) * 14), {
        x,
        z,
        scale: between(0.8, 1.1),
        cross: true,
      });
      plant("flowers", 70 + j, flowers(70 + j), { x: x - s * 2.7, z: z + 1.5 });
      plant("stone", j, stone(j), { x: x + s * 2, z: z + 1, scale: 0.6 });
      plant("shrub", 90 + j, shrub(90 + j), {
        x: x - s * 1.4,
        z: z + 3,
        scale: 0.8,
      });
    }
  for (let i = 0; i < 40; i++) {
    let z = -9 + i * 2.1,
      s = i % 2 ? 1 : -1;
    plant("flowers", i + 60, flowers(i + 60), {
      x: rx(z) + s * between(7.8, 9.8),
      z,
      scale: between(0.45, 0.7),
    });
  }
  // Preserve the intervening reeds, edge stones and lily cards too, including RNG order.
  for (let i = 0; i < 50; i++) {
    let z = -11 + i * 1.9,
      s = i % 2 ? 1 : -1,
      x = rx(z) + s * 4.7;
    const asset = [
      P2.shape.mound(P2.rng(i), { w: 1.3, h: 1.5, lobes: 5, depth: 0.6 }),
      (P) => {
        base("#6a987b")(P);
        P.layer((g) => {
          for (let j = 0; j < 4; j++) {
            g.save();
            g.translate((j - 1.5) * 0.24, 0.6);
            g.rotate((j - 1.5) * 0.2);
            g.fillStyle = j % 2 ? "#b6c894" : "#4e7e67";
            g.beginPath();
            g.moveTo(0, -0.55);
            g.bezierCurveTo(0.12, -0.165, 0.12, 0.33, 0, 0.55);
            g.bezierCurveTo(-0.12, 0.11, -0.12, -0.22, 0, -0.55);
            g.fill();
            g.restore();
          }
        });
        P.rim();
      },
    ];
    plant("reed", i, asset, { x, z, sway: 0.025 });
    if (i % 3 === 0)
      plant("stone", i + 6, stone(i + 6), {
        x: x + s,
        z: z + 0.7,
        scale: 0.45,
      });
  }
  for (let i = 0; i < 20; i++) {
    let z = 2 + i * 3.8,
      x = rx(z) + (i % 2 ? 3 : -3);
    const pad = makeCard(ellipse(0, 0, 0.6, 0.48), {
      paper: H.paper,
      pxPerUnit: 32,
      paint: (P) => {
        base("#6f9f7e")(P);
        P.layer(ellipse(-0.1, 0.1, 0.36, 0.27), "#a3bb89");
        P.rim();
      },
    });
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(x, 0.09, z);
    pad.name = "lower-legacy-lily";
    pad.userData.garden = {
      kind: "lily",
      seed: i,
      x,
      z,
      y: 0.09,
      scale: 1,
      legacy: true,
    };
    H.scene.add(pad);
    nodes.push(pad);
  }
  const extension = [];
  for (let k = 0; k < 6; k++) {
    const t = oak(240 + k),
      b = flowers(320 + k),
      r = stone(380 + k);
    extension.push([
      t,
      H.printed(...t, { cross: true }),
      b,
      H.printed(...b),
      r,
      H.printed(...r),
    ]);
  }
  for (let j = 0; j < 21; j++)
    for (const s of [-1, 1]) {
      const z = 94 + j * 6.5,
        x = rx(z) + s * (14 + (j % 3) * 1.4),
        v = extension[j % 6];
      plant("tree", 240 + (j % 6), v[0], {
        x,
        z,
        yaw: 0,
        cross: true,
        materials: v[1],
        scale: 0.9 + (j % 3) * 0.08,
      });
      plant("flowers", 320 + (j % 6), v[2], {
        x: rx(z) + s * 9,
        z: z + 1,
        yaw: 0,
        materials: v[3],
      });
      plant("stone", 380 + (j % 6), v[4], {
        x: rx(z) + s * 11,
        z: z + 2,
        yaw: 0,
        materials: v[5],
        scale: 0.65,
      });
    }
  return nodes;
}
