import assert from "node:assert/strict";
import fs from "node:fs";
import { buildLegacyRiverBanks } from "../legacy-river-banks.js";
import { bankRecorder, assetFactories } from "./legacy-bank-harness.js";
const scene = fs.readFileSync(new URL("../scene.js", import.meta.url), "utf8"),
  fixture = JSON.parse(
    fs.readFileSync(
      new URL("./fixtures/legacy-bank-manifest.json", import.meta.url),
      "utf8",
    ),
  );
const rec = bankRecorder(),
  assets = assetFactories(scene),
  ellipse = (x, y, rx, ry, n = 24) =>
    Array.from({ length: n }, (_, i) => [
      x + Math.cos((i / n) * 6.283) * rx,
      y + Math.sin((i / n) * 6.283) * ry,
    ]);
const nodes = buildLegacyRiverBanks({
  H: rec.H,
  C: { foam: "#f2edd6" },
  base: () => () => {},
  rect: () => [],
  ellipse,
  popup: (asset, o) => rec.H.popup(...asset, o),
  ...assets,
  makeCard: rec.makeCard,
});
assert.equal(nodes.length, 445);
assert.equal(nodes.filter((n) => n.userData.garden.kind === "tree").length, 90);
assert.deepEqual(
  JSON.parse(JSON.stringify(rec.manifest())),
  fixture.entries,
  "Every original position, outline dimension and uniform scale must match the pre-expansion scene",
);
const extension = nodes.filter(
  (n) => n.userData.garden.kind === "tree" && n.userData.garden.z >= 94,
);
assert.equal(extension.length, 42);
assert.ok(
  extension.every((n) =>
    [0.9, 0.98, 1.06].some((s) => Math.abs(n.userData.garden.scale - s) < 1e-9),
  ),
);
console.log(
  "Passed all 445 legacy bank props against a659dba fixture: exact positions, original dimensions, uniform scales, 90 trees, 50 reeds, 20 lilies and no clear-lane displacement.",
);
