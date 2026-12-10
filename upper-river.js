import * as THREE from "three";
import { makeCard } from "./vendor/lib/paperkit-3d.js";
import { UPPER, fishingSeats } from "./world-config.js";
/* PAPER SPEC: three individually printed land/water panels on open folded rock ribs.
   Eight inlaid timber fishing bays, broad rear circulation walks, paired plank stairs,
   a rear footbridge, muted ochre paper lanterns and small moss/flower clusters.
   Original river palette/light is supplied by scene.js. No new light sources.
   The navigable floor and stair grade use the same UPPER coordinates as SeatManager. */
export function buildUpperRiver({
  H,
  C,
  base,
  rect,
  ellipse,
  popup,
  tree,
  bush,
  rock,
}) {
  const root = new THREE.Group();
  root.name = "upper-river";
  H.scene.add(root);
  const assets = new Map();
  function sheet(
    name,
    outline,
    paint,
    { x = 0, y = 0, z = 0, rx = 0, ry = 0 } = {},
  ) {
    let template = assets.get(name);
    if (!template) {
      template = makeCard(outline, {
        paper: H.paper,
        paint,
        pxPerUnit: 35,
        thickness: 0.065,
        back: "mirror",
      });
      assets.set(name, template);
    }
    const n = template.clone();
    n.name = name;
    n.rotation.set(rx, ry, 0);
    n.position.set(x, y, z);
    root.add(n);
    return n;
  }
  const floor = UPPER.height - 0.04;
  // New cut edges/ink compositions per segment, rather than stretching the old deck texture.
  for (let i = 0; i < 3; i++) {
    const front = UPPER.front - i * 13.1,
      back = front - 13.2,
      center = (front + back) / 2,
      h = (front - back) / 2,
      w = UPPER.halfWidth;
    const outline =
      i === 0
        ? [
            [-w, -h],
            [-15.1, -h],
            [-15.1, -h + 5.65],
            [-8.4, -h + 5.65],
            [-8.4, -h],
            [8.4, -h],
            [8.4, -h + 5.65],
            [15.1, -h + 5.65],
            [15.1, -h],
            [w, -h],
            [w, h - 1],
            [w - 0.6, h],
            [-w + 0.5, h],
            [-w, h - 0.8],
          ]
        : [
            [-w, -h],
            [w - 0.4, -h],
            [w, h - 1],
            [w - 0.6, h],
            [-w + 0.5, h],
            [-w, h - 0.8],
          ];
    sheet(
      "upper-land-panel-" + i,
      outline,
      (P) => {
        base("#bccca5")(P);
        P.layer(
          [
            [i === 0 ? -3.6 : -5.7, -h],
            [i === 0 ? 3.6 : 5.7, -h],
            [5.55, h],
            [-5.55, h],
          ],
          C.foam,
        );
        P.layer(
          [
            [i === 0 ? -3.1 : -5.2, -h],
            [i === 0 ? 3.1 : 5.2, -h],
            [5.1, h],
            [-5.1, h],
          ],
          C.water,
        );
        P.layer(
          [
            [-2.7, -h],
            [2.9, -h],
            [2.6, h],
            [-2.8, h],
          ],
          "#5ba29c",
        );
        for (const s of [-1, 1]) {
          P.layer(
            [
              [s * 9, -h],
              [s * 14.7, -h],
              [s * 14.7, h],
              [s * 9, h],
            ],
            "#d8d7b4",
          );
          for (let j = 0; j < 16; j++) {
            const yy = -h + 0.3 + j * 0.82;
            P.layer(
              [
                [s * 9.3, yy],
                [s * 14.3, yy + 0.05],
                [s * 14.2, yy + 0.11],
                [s * 9.4, yy + 0.08],
              ],
              "#b6bd98",
            );
          }
        }
        for (let j = 0; j < 32; j++) {
          const x = Math.sin(j * 4.7 + i) * 4.4,
            yy = -h + 0.2 + ((j * 1.319) % (2 * h - 0.4));
          P.layer(
            [
              [x - 0.35, yy],
              [x + 0.45, yy],
              [x + 0.3, yy + 0.07],
              [x - 0.32, yy + 0.09],
            ],
            j % 3 ? C.foam : "#4a918c",
          );
        }
        for (const s of [-1, 1])
          for (let j = 0; j < 14; j++) {
            const x = s * (5.8 + (j % 3) * 0.8),
              yy = -h + 0.3 + j * 0.87;
            P.layer(ellipse(x, yy, 0.18, 0.1), j % 3 ? "#97ae88" : "#dcd7b8");
          }
        P.rim();
      },
      { y: floor, z: center, rx: -Math.PI / 2 },
    );
    // Slotted rock supports and longitudinal folded side skins, leaving the underside open.
    for (const s of [-1, 1]) {
      sheet(
        "upper-side-rib-" + i,
        [
          [-6.7, 0],
          [6.7, 0],
          [6.45, 5.65],
          [5.9, 6.2],
          [-6.3, 6.2],
        ],
        (P) => {
          base("#91a58d")(P);
          P.layer(
            [
              [-6.4, 0.3],
              [-4.6, 5.9],
              [-1.2, 6.2],
              [-2.2, 1],
            ],
            "#b7c5a2",
          );
          P.layer(
            [
              [-1.8, 0.3],
              [0.8, 6.2],
              [3.1, 6.1],
              [1.1, 1.3],
            ],
            "#698a78",
          );
          P.layer(
            [
              [-6.3, 5.7],
              [6.4, 5.7],
              [6.3, 6.2],
              [-6.3, 6.2],
            ],
            C.moss,
          );
          P.rim();
        },
        { x: s * (UPPER.halfWidth - 1), z: center, ry: Math.PI / 2 },
      );
    }
    for (const s of [-1, 1])
      sheet(
        "upper-cross-support",
        [
          [0, 0],
          [1.3, 0],
          [1.6, 6.2],
          [-1.2, 6.2],
        ],
        (P) => {
          base("#91a58d")(P);
          P.layer(
            [
              [0.5, 0.2],
              [1.2, 0.2],
              [1.5, 6.1],
              [0.7, 6.1],
            ],
            "#b7c5a2",
          );
          P.rim();
        },
        { x: s * 9, z: back + 1 },
      );
  }
  // A newly printed continuous water sheet covers panel joins without stretching any old texture.
  const waterHalf = (UPPER.front - UPPER.back) / 2,
    waterZ = (UPPER.front + UPPER.back) / 2;
  sheet(
    "upper-continuous-water",
    [
      [-3.12, -waterHalf],
      [3.12, -waterHalf],
      [5.16, -waterHalf + 4],
      [5.16, waterHalf],
      [-5.16, waterHalf],
      [-5.16, -waterHalf + 4],
    ],
    (P) => {
      base(C.water)(P);
      P.layer(
        [
          [-2.65, -waterHalf],
          [2.65, -waterHalf],
          [2.95, waterHalf],
          [-2.95, waterHalf],
        ],
        "#5ba29c",
      );
      for (let i = 0; i < 92; i++) {
        const yy = -waterHalf + 0.2 + ((i * 0.983) % (waterHalf * 2 - 0.4)),
          half = Math.min(4.65, 2.65 + (yy + waterHalf) * 0.15),
          x = Math.sin(i * 7.31) * half;
        P.layer(
          [
            [x - 0.22, yy],
            [x + 0.3, yy],
            [x + 0.24, yy + 0.055],
            [x - 0.24, yy + 0.075],
          ],
          i % 3 ? C.foam : "#4a918c",
        );
      }
    },
    { y: UPPER.height - 0.022, z: waterZ, rx: -Math.PI / 2 },
  );
  for (const seat of fishingSeats().filter(
    (s) => s.zone === "UPPER_WATERFALL",
  )) {
    sheet(
      "upper-fishing-bay",
      [
        [-1.75, -2.7],
        [1.75, -2.7],
        [1.9, 2.5],
        [1.6, 2.7],
        [-1.6, 2.7],
        [-1.9, 2.5],
      ],
      (P) => {
        base(C.wood)(P);
        for (let i = 0; i < 7; i++) {
          const yy = -2.5 + i * 0.75;
          P.layer(
            [
              [-1.65, yy],
              [1.65, yy],
              [1.7, yy + 0.55],
              [-1.65, yy + 0.55],
            ],
            i % 2 ? "#c5ae7a" : "#b59e70",
          );
          P.layer(
            [
              [-1.55, yy + 0.1],
              [1.45, yy + 0.13],
              [1.4, yy + 0.18],
              [-1.5, yy + 0.16],
            ],
            "#dfca96",
          );
        }
        P.layer(ellipse(0, 0, 0.42, 0.55), "#7c8b68");
        P.layer(ellipse(0, 0, 0.26, 0.38), "#cfc393");
        P.rim();
      },
      { x: seat.x, y: UPPER.height - 0.005, z: seat.z, rx: -Math.PI / 2 },
    );
    // Low flowers sit between bays and away from both circulation lanes.
    const at = seat.z - 3.5;
    popup(rock(610 + seat.index), {
      x: seat.side * 8.5,
      z: at - 0.45,
      scale: 0.23,
      sway: 0,
    }).group.position.y = UPPER.height;
  }
  // Chunky pink/cream paper flowers in low moss planters, between the casting bays.
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++) {
      const z =
        UPPER.firstSeatZ -
        row * UPPER.seatSpacing -
        UPPER.seatSpacing / 2 +
        1.6;
      sheet(
        "upper-moss-planter",
        [
          [-0.8, 0],
          [0.8, 0],
          [0.9, 0.3],
          [0.65, 0.47],
          [-0.65, 0.47],
          [-0.9, 0.3],
        ],
        (P) => {
          base("#8d9e7b")(P);
          P.layer(
            [
              [-0.72, 0.07],
              [0.72, 0.07],
              [0.7, 0.22],
              [-0.7, 0.22],
            ],
            "#b8c295",
          );
          P.layer(
            [
              [-0.66, 0.33],
              [0.66, 0.33],
              [0.56, 0.46],
              [-0.56, 0.46],
            ],
            C.moss,
          );
          P.rim();
        },
        { x: side * 17, y: UPPER.height, z },
      );
      sheet(
        "upper-garden-flowers",
        [
          [-0.75, 0.25],
          [-0.8, 0.6],
          [-0.55, 0.83],
          [-0.35, 0.77],
          [-0.24, 1.04],
          [0.04, 1.15],
          [0.25, 0.91],
          [0.52, 1.0],
          [0.78, 0.78],
          [0.68, 0.3],
        ],
        (P) => {
          base(C.moss)(P);
          P.layer(ellipse(-0.35, 0.56, 0.32, 0.12), "#b7c98b");
          P.layer(ellipse(0.33, 0.61, 0.32, 0.12), "#6a906d");
          for (const [j, [x, y]] of [
            [-0.47, 0.75],
            [0, 1.0],
            [0.48, 0.85],
          ].entries()) {
            for (let k = 0; k < 5; k++)
              P.layer(
                ellipse(
                  x + Math.cos(k * 1.257) * 0.12,
                  y + Math.sin(k * 1.257) * 0.12,
                  0.12,
                  0.12,
                ),
                j % 2 ? C.foam : C.pink,
              );
            P.layer(ellipse(x, y, 0.07, 0.07), C.gold);
          }
          P.rim();
        },
        { x: side * 17, y: UPPER.height, z: z + 0.03 },
      );
    }
  // Recessed waiting alcoves keep re-routing anglers off the circulation lanes.
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++) {
      const z = UPPER.firstSeatZ - UPPER.seatSpacing * (row + 0.5);
      sheet(
        "upper-waiting-alcove",
        [
          [-1.9, -2.4],
          [1.7, -2.4],
          [1.9, -2.1],
          [1.9, 2.1],
          [1.7, 2.4],
          [-1.9, 2.4],
        ],
        (P) => {
          base("#bac6a2")(P);
          P.layer(
            [
              [-1.7, -2.2],
              [1.5, -2.2],
              [1.7, 2.2],
              [-1.7, 2.2],
            ],
            "#d6d6b4",
          );
          for (let j = 0; j < 5; j++) {
            const yy = -1.8 + j * 0.8;
            P.layer(
              [
                [-1.6, yy],
                [1.5, yy + 0.02],
                [1.5, yy + 0.1],
                [-1.6, yy + 0.08],
              ],
              "#b1bb96",
            );
          }
          P.rim();
        },
        { x: side * 16.3, y: floor, z, rx: -Math.PI / 2 },
      );
      sheet(
        "upper-alcove-support",
        [
          [-0.5, 0],
          [0.5, 0],
          [0.65, 6.2],
          [-0.65, 6.2],
        ],
        (P) => {
          base("#91a58d")(P);
          P.layer(
            [
              [-0.4, 0.1],
              [0, 6.1],
              [0.6, 6.1],
              [0.4, 0.1],
            ],
            "#b7c5a2",
          );
          P.rim();
        },
        { x: side * 17, z },
      );
    }
  // Two continuous narrow plank grades carry the feet; outer treads/stringers read as stairs.
  const run = UPPER.stairBottomZ - UPPER.stairTopZ,
    rise = UPPER.height - 0.08,
    length = Math.hypot(run, rise),
    slope = -Math.atan2(run, rise);
  for (const s of [-1, 1]) {
    sheet(
      "upper-stair-planks",
      rect(UPPER.stairWidth, length + 0.12),
      (P) => {
        base(C.wood)(P);
        for (let i = 0; i < 28; i++) {
          const y = (i * length) / 28;
          P.layer(
            [
              [-3.2, y],
              [3.2, y],
              [3.2, y + 0.075],
              [-3.2, y + 0.075],
            ],
            "#d3bd8a",
          );
        }
        P.layer(
          [
            [-0.055, 0],
            [0.055, 0],
            [0.055, length],
            [-0.055, length],
          ],
          "#85744e",
        );
        P.rim();
      },
      { x: s * UPPER.stairCenter, y: 0.08, z: UPPER.stairBottomZ, rx: slope },
    );
    for (const offset of [-3.3, 3.3])
      sheet(
        "upper-stair-stringer",
        [
          [0, 0],
          [run + 0.2, rise],
          [run + 0.2, rise - 0.35],
          [0, -0.35],
        ],
        (P) => {
          base("#9b8b65")(P);
          P.layer(
            [
              [0, -0.08],
              [run + 0.2, rise - 0.08],
              [run + 0.2, rise - 0.2],
              [0, -0.2],
            ],
            "#c8b17e",
          );
          P.rim();
        },
        {
          x: s * UPPER.stairCenter + offset,
          y: 0.08,
          z: UPPER.stairBottomZ,
          ry: Math.PI / 2,
        },
      );
    // Only the outside rail; no rails cross the walking lanes or the open casting edge.
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      sheet(
        "upper-stair-post",
        rect(0.14, 1.25),
        (P) => {
          base("#9b8b65")(P);
          P.layer(rect(0.05, 1.18), "#d4c394");
          P.rim();
        },
        {
          x: s * UPPER.stairRail,
          y: 0.08 + rise * u,
          z: UPPER.stairBottomZ - run * u,
        },
      );
    }
    sheet(
      "upper-stair-handrail",
      [
        [0, 1.2],
        [run, 1.2 + rise],
        [run, 1.35 + rise],
        [0, 1.35],
      ],
      (P) => {
        base(C.wood)(P);
        P.rim();
      },
      {
        x: s * UPPER.stairRail,
        y: 0.08,
        z: UPPER.stairBottomZ,
        ry: Math.PI / 2,
      },
    );
    // A short front fence leaves the stair mouth and casting channel open.
    sheet(
      "upper-front-railing",
      rect(4.1, 1.1),
      (P) => {
        base("#9b8b65")(P);
        P.layer(
          rect(3.8, 0.12).map(([x, y]) => [x, y + 0.67]),
          "#d4c394",
        );
        P.rim();
      },
      { x: s * 6.7, y: UPPER.height, z: -16.3 },
    );
  }
  sheet(
    "upper-rear-footbridge",
    [
      [-14.3, -1.7],
      [14.3, -1.7],
      [14.3, 1.7],
      [-14.3, 1.7],
    ],
    (P) => {
      base(C.wood)(P);
      for (let x = -14; x < 14; x += 0.8)
        P.layer(
          [
            [x, -1.5],
            [x + 0.1, -1.5],
            [x + 0.1, 1.5],
            [x, 1.5],
          ],
          "#d3bd8a",
        );
      P.rim();
    },
    { y: UPPER.height - 0.005, z: UPPER.bridgeZ, rx: -Math.PI / 2 },
  );
  for (const s of [-1, 1]) {
    // Short low lanterns and outer shrubs never stand between camera and a bay.
    for (let j = 0; j < 3; j++) {
      const z = UPPER.firstSeatZ - j * UPPER.seatSpacing;
      popup(tree(710 + j + (s + 1) * 3), {
        x: s * 15.35,
        z,
        scale: 0.32,
        cross: true,
        sway: 0.007,
      }).group.position.y = UPPER.height;
    }
    for (let j = 0; j < 4; j++) {
      const z = -23 - j * 7.8;
      sheet(
        "upper-lantern-post",
        rect(0.1, 1.7),
        (P) => {
          base("#8c7f5d")(P);
          P.rim();
        },
        { x: s * 15.2, y: UPPER.height, z },
      );
      sheet(
        "upper-paper-lantern",
        [
          [-0.3, 0.05],
          [0.3, 0.05],
          [0.38, 0.37],
          [0.25, 0.65],
          [-0.25, 0.65],
          [-0.38, 0.37],
        ],
        (P) => {
          base("#d0ab65")(P);
          P.layer(
            rect(0.22, 0.47).map(([x, y]) => [x, y + 0.11]),
            "#e3cf92",
          );
          P.rim();
        },
        { x: s * 15.2, y: UPPER.height + 1.15, z: z + 0.02 },
      );
    }
  }
  sheet(
    "upper-welcome-sign",
    [
      [-2.1, 0],
      [2.1, 0],
      [2.3, 1],
      [-2.3, 1],
    ],
    (P) => {
      base("#c9bb91")(P);
      P.layer(
        [
          [-1.95, 0.15],
          [1.95, 0.15],
          [2.02, 0.86],
          [-2.02, 0.86],
        ],
        "#e2dbb6",
      );
      P.layer((g) => {
        g.fillStyle = C.ink;
        g.font = "bold .34px serif";
        g.textAlign = "center";
        g.save();
        g.translate(0, 0.4);
        g.scale(1, -1);
        g.fillText("BẾN THƯỢNG LƯU", 0, 0);
        g.restore();
      });
      P.rim();
    },
    { x: 0, y: UPPER.height + 0.12, z: -53.7 },
  );
  return root;
}
