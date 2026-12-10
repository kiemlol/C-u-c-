import vm from "node:vm";
import * as P2 from "../vendor/lib/paperkit-2d.js";

// Record geometry/placement without WebGL. makeCard still executes its paint callback:
// the original upper deck consumes graphics RNG inside that callback.
export function bankRecorder(recording = true) {
  const records = [];
  const canvas = new Proxy({}, { get: () => () => {} }),
    P = {
      gradient() {},
      felt() {},
      rim() {},
      layer(layer) {
        if (typeof layer === "function") layer(canvas);
      },
    };
  const node = () => ({
    userData: {},
    rotation: {},
    position: {
      x: 0,
      y: 0,
      z: 0,
      set(x, y, z) {
        Object.assign(this, { x, y, z });
      },
    },
  });
  const makeCard = (pts, options = {}) => {
    options.paint?.(P);
    const n = node();
    if (recording) records.push({ type: "card", pts, options, node: n });
    return n;
  };
  const popup = (pts, paint, options = {}) => {
    const n = node();
    n.position.set(options.x ?? 0, 0, options.z ?? 0);
    if (recording) records.push({ type: "popup", pts, options, node: n });
    return { group: n };
  };
  const H = {
    flags: { TEST: false },
    scene: { add() {} },
    printGround() {},
    popup,
    printed() {
      return [];
    },
    paper: {},
  };
  return {
    records,
    H,
    makeCard,
    setRecording(v) {
      recording = v;
    },
    manifest() {
      return records.map(({ type, pts, options, node }) => ({
        type,
        x: node.position.x,
        z: node.position.z,
        width:
          Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])),
        height:
          Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1])),
        scale: options.scale ?? 1,
        cross: !!options.cross,
        yaw: options.yaw ?? null,
        rotationX: node.rotation.x ?? 0,
      }));
    },
  };
}

export function assetFactories(sceneSource) {
  const code = sceneSource
    .split("\n")
    .filter((l) => /^function (tree|bush|rock)\(/.test(l))
    .join("\n");
  const palette = vm.runInNewContext(
    "(" + sceneSource.match(/const C=(\{[^\n]+\});/)[1] + ")",
  );
  const context = {
    P2,
    C: palette,
    base: () => () => {},
    leaf() {},
    between() {
      throw Error("Legacy factory must use its private graphics stream");
    },
  };
  vm.runInNewContext(code + "\nglobalThis.assets={tree,bush,rock}", context);
  return context.assets;
}

export function originalManifest(sceneSource) {
  const rec = bankRecorder(false),
    marker = "// Bank clusters, all varied and kept off the seating paths.";
  let code =
    sceneSource.slice(
      0,
      sceneSource.indexOf(
        "for(let s of [-1,1])for(let j=0;j<3;j++){popup(tree(105",
      ),
    ) + "\n}";
  code = code
    .replace(/^import[^\n]*\n/gm, "")
    .replace(marker, "beginBanks();\n" + marker);
  const context = {
    P2,
    createHarness: () => rec.H,
    makeCard: rec.makeCard,
    CameraDirector: class {},
    GROUND_END: 290,
    beginBanks: () => rec.setRecording(true),
  };
  vm.runInNewContext(code, context);
  return rec.manifest();
}
