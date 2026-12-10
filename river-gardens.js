import { UPPER, riverX } from "./world-config.js";

// PAPER SPEC: restore the close, leafy banks in the user's earlier game frame.
// Existing moss/teal trees, cream/pink flowers and folded grey-green stones;
// 4.2-unit crossed crowns behind the 10/13.5 walking lanes, no new lights.
// Ground-height herbs are allowed underfoot; woody plants stay out of routes.
export function lowerGardenLayout() {
  const items = [];
  for (let row = 0; row < 36; row++) {
    const z = -8.6 + row * 6.4;
    for (const side of [-1, 1]) {
      items.push({
        kind: "tree",
        variant: (row + (side > 0 ? 3 : 0)) % 6,
        x: riverX(z) + side * 17.6,
        z,
        width: 3.9 + (row % 3) * 0.15,
        heightScale: 0.88 + (row % 3) * 0.045,
      });
      // Low planted pockets beside the angler, rather than beyond the forest.
      const at = z + 4.5;
      items.push({
        kind: "flowers",
        variant: (row + (side > 0 ? 2 : 0)) % 6,
        x: riverX(at) + side * 7.6,
        z: at,
        width: 2,
        heightScale: 0.85,
      });
      items.push({
        kind: "stone",
        variant: row % 6,
        x: riverX(z + 3.8) + side * 8.1,
        z: z + 3.8,
        width: 1.35,
        heightScale: 0.47,
      });
      items.push({
        kind: "shrub",
        variant: (row + 2) % 6,
        x: riverX(z) + side * 18.1,
        z: z + 0.2,
        width: 1.3,
        heightScale: 0.5,
      });
    }
  }
  return items;
}

function widthOf(asset) {
  let lo = Infinity,
    hi = -Infinity;
  for (const p of asset[0]) {
    lo = Math.min(lo, p[0]);
    hi = Math.max(hi, p[0]);
  }
  return Math.max(0.1, hi - lo);
}

export function createGardenStamp({ H, popup, tree, bush, rock }) {
  const templates = new Map();
  return function plant(item, y = 0.08) {
    const key = item.kind + ":" + item.variant;
    let t = templates.get(key);
    if (!t) {
      const asset =
        item.kind === "tree"
          ? tree(900 + item.variant)
          : item.kind === "stone"
            ? rock(960 + item.variant)
            : bush(930 + item.variant, item.kind === "flowers");
      t = {
        asset,
        width: widthOf(asset),
        materials: H.printed(...asset, {
          cross: item.kind === "tree",
          res: 0.7,
        }),
      };
      templates.set(key, t);
    }
    const size = item.width / t.width;
    const h = popup(t.asset, {
      x: item.x,
      z: item.z,
      scale: 1,
      cross: item.kind === "tree",
      materials: t.materials,
      sway: item.kind === "stone" ? 0 : 0.008,
      yaw: 0,
    });
    h.group.position.y = y;
    h.group.scale.set(size, item.heightScale ?? size, size);
    h.group.name = (y > 2 ? "upper" : "lower") + "-garden-" + item.kind;
    h.group.userData.garden = { ...item, y };
    return h.group;
  };
}

export function buildLowerGardens(api) {
  const stamp = createGardenStamp(api),
    nodes = [];
  for (const item of lowerGardenLayout()) nodes.push(stamp(item));
  return nodes;
}

export function upperGardenLayout() {
  const items = [];
  for (const side of [-1, 1]) {
    // Tall trees/outcrops behind the bridge frame the upper garden, never its anglers.
    items.push({
      kind: "tree",
      variant: side < 0 ? 1 : 4,
      x: side * 15.5,
      z: -53.85,
      width: 4.2,
      heightScale: 0.86,
    });
    items.push({
      kind: "stone",
      variant: 2,
      x: side * 14.8,
      z: -53.85,
      width: 1.9,
      heightScale: 0.7,
    });
    for (let row = 0; row < 3; row++) {
      const mid = UPPER.firstSeatZ - UPPER.seatSpacing * (row + 0.5);
      items.push({
        kind: "flowers",
        variant: row,
        x: side * 7.9,
        z: mid + 1.6,
        width: 1.65,
        heightScale: 0.9,
      });
      items.push({
        kind: "shrub",
        variant: row + 2,
        x: side * 8,
        z: mid + 1.3,
        width: 1.1,
        heightScale: 0.58,
      });
      items.push({
        kind: "stone",
        variant: row,
        x: side * 8,
        z: mid - 1.7,
        width: 1.4,
        heightScale: 0.55,
      });
      // Outer alcove corners leave the central holding point at (16.5, mid) free.
      items.push({
        kind: "stone",
        variant: row + 3,
        x: side * 17.2,
        z: mid - 1.8,
        width: 1.7,
        heightScale: 0.8,
      });
      items.push({
        kind: "flowers",
        variant: row + 3,
        x: side * 17.3,
        z: mid - 1.65,
        width: 0.9,
        heightScale: 0.55,
      });
    }
  }
  return items;
}

export function buildUpperGardens(api) {
  const stamp = createGardenStamp(api),
    nodes = [];
  for (const item of upperGardenLayout()) nodes.push(stamp(item, UPPER.height));
  return nodes;
}
