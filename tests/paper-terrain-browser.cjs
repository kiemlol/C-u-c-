const { chromium } = require("@playwright/test");
const fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const errors = [];
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.setDefaultTimeout(180000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() =>
    localStorage.setItem(
      "songmo-v1",
      JSON.stringify({
        players: Array.from({ length: 60 }, (_, id) => ({
          id,
          name: "Khách " + id,
          score: id < 8 ? 20000 - id * 1000 : 0,
          catches: [],
        })),
        slots: 8,
        seatingConfigVersion: 1,
        threshold: 1000,
        me: null,
        paused: true,
      }),
    ),
  );
  await p.goto("http://localhost:3002/?size=1080x1920");
  await p.waitForFunction(() => __papercraft?.ready);
  await p.evaluate(() => {
    songMo.director.setMode("MANUAL");
    __papercraft.restart();
    __papercraft.step(15);
  });
  await p.locator("#cinema").click();
  fs.mkdirSync("frames/terrain", { recursive: true });
  for (const [name, x, y, z, d] of [
    ["lower-wide", 1, 0.1, 70, 83],
    ["lower-close", -9, 0.15, 45, 38],
    ["upper-wide", 0, 6.3, -35, 76],
    ["upper-close", -9, 6.3, -35, 38],
    ["paper-edge-detail", -7, 0.13, 46.2, 21],
  ]) {
    await p.evaluate(
      ({ x, y, z, d }) => {
        Object.assign(songMo.camera.goal, {
          x,
          y,
          z,
          distance: d,
          yaw: 0,
          pitch: (49 * Math.PI) / 180,
          fov: 28,
        });
        __papercraft.step(5);
      },
      { x, y, z, d },
    );
    await p.screenshot({
      path: `frames/terrain/${process.env.CAPTURE_PREFIX || "review"}-${name}.png`,
    });
  }
  const stats = await p.evaluate(() => {
    const root = __papercraft.scene.getObjectByName("artisan-paper-terrain"),
      w = songMo.riverLife.waterEffects;
    const snapshot = () => ({
      seed: songMo.game.seed,
      actors: [...songMo.actors.values()].map((a) => [
        a.p.id,
        ...a.pos.toArray(),
        a.currentSeatId,
      ]),
      water: [
        ...w.river.positions,
        ...w.falls.positions,
        ...w.drops.instanceMatrix.array,
      ],
      camera: songMo.camera.spec.position.toArray(),
    });
    const before = snapshot();
    root.visible = false;
    const hidden = snapshot();
    root.visible = true;
    const after = snapshot();
    const props = [];
    __papercraft.scene.traverse((o) => {
      if (o.userData.garden?.legacy) props.push(o.userData.garden);
    });
    return {
      stable:
        JSON.stringify(before) === JSON.stringify(hidden) &&
        JSON.stringify(before) === JSON.stringify(after),
      players: songMo.game.players.length,
      upper: songMo.seating.occupancy().used,
      props,
      meshes: root.children.length,
      materials: new Set(root.children.map((m) => m.material)).size,
      vertices: root.children.reduce(
        (n, m) => n + m.geometry.attributes.position.count,
        0,
      ),
      sheets: root.userData.terrain.sheets,
    };
  });
  const assert = require("node:assert/strict"),
    old = require("./fixtures/legacy-bank-manifest.json").entries;
  assert.ok(stats.stable);
  assert.equal(stats.players, 60);
  assert.equal(stats.upper, 8);
  assert.equal(stats.meshes, 6);
  assert.equal(stats.materials, 1);
  assert.equal(stats.props.length, old.length);
  for (let i = 0; i < old.length; i++)
    for (const key of ["x", "z", "scale", "width", "height"])
      if (
        typeof old[i][key] === "number" &&
        (stats.props[i].kind !== "lily" || !["width", "height"].includes(key))
      )
        assert.ok(
          Math.abs(stats.props[i][key] - old[i][key]) < 1e-10,
          key + " prop " + i,
        );
  assert.deepEqual(errors, []);
  delete stats.props;
  fs.writeFileSync(
    "frames/terrain/browser.json",
    JSON.stringify({ ...stats, errors }, null, 2) + "\n",
  );
  await b.close();
  console.log(
    "Passed terrain macro/overview renders at 1080x1920, 60 players/8 upper, unchanged 445 props, water buffers, actors, gameplay seed and camera when changing terrain visibility.",
  );
})();
