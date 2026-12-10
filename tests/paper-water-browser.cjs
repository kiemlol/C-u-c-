const { chromium } = require("@playwright/test"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const dir = "frames/paper-water";
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({
      executablePath: "/usr/bin/chromium",
      headless: true,
      args: ["--no-sandbox"],
    }),
    p = await b.newPage({ viewport: { width: 1080, height: 1920 } }),
    errors = [];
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
  await p.goto("http://localhost:3002/?size=1080x1920", {
    waitUntil: "domcontentloaded",
  });
  await p.waitForFunction(() => window.__papercraft?.ready);
  await require("./browser-success-fixture.cjs")(p);
  await p.evaluate(() => {
    songMo.director.setMode("OVERVIEW");
    __papercraft.restart();
    __papercraft.step(15);
  });
  await p.locator("#cinema").click();
  const scope = await p.evaluate(() => {
    const legacy = [],
      hidden = [];
    __papercraft.scene.traverse((o) => {
      if (o.userData.garden?.legacy) legacy.push(o.userData.garden);
      if (o.userData.waterLegacy) hidden.push(o.visible);
    });
    const w = songMo.riverLife.waterEffects,
      m = [],
      g = new Set(),
      mat = new Set();
    w.root.traverse((o) => {
      if (o.isMesh) {
        m.push(o.name);
        g.add(o.geometry.uuid);
        mat.add(o.material.uuid);
      }
    });
    return {
      legacy,
      hidden,
      meshes: m,
      geometries: g.size,
      materials: mat.size,
      matte:
        w.material.isMeshLambertMaterial &&
        !w.material.transparent &&
        w.material.opacity === 1,
      players: songMo.game.players.length,
      upper: songMo.seating.occupancy().used,
      standing: [...songMo.actors].map(([id, a]) => [
        id,
        a.pos.toArray(),
        a.currentSeatId,
      ]),
      seed: songMo.game.seed,
      scores: songMo.game.players.map((p) => [p.id, p.score, p.fishingXP]),
      lens: songMo.camera.goal.fov,
    };
  });
  const old = require("./fixtures/legacy-bank-manifest.json").entries;
  assert.equal(scope.legacy.length, 445);
  for (let i = 0; i < old.length; i++) {
    for (const key of ["x", "z", "scale"])
      assert.ok(
        Math.abs(scope.legacy[i][key] - old[i][key]) < 1e-10,
        "legacy " + key + " at " + i,
      );
    if (scope.legacy[i].kind !== "lily")
      for (const key of ["width", "height"])
        assert.ok(
          Math.abs(scope.legacy[i][key] - old[i][key]) < 1e-10,
          "legacy " + key + " at " + i,
        );
  }
  assert.equal(scope.players, 60);
  assert.equal(scope.upper, 8);
  assert.equal(scope.meshes.length, 6);
  assert.equal(scope.geometries, 6);
  assert.equal(scope.materials, 1);
  assert.ok(scope.matte);
  assert.equal(scope.hidden.length, 16);
  assert.ok(scope.hidden.every((v) => !v));
  async function view(x, y, z, distance) {
    await p.evaluate(
      ({ x, y, z, distance }) => {
        songMo.director.setMode("MANUAL");
        Object.assign(songMo.camera.goal, {
          x,
          y,
          z,
          distance,
          yaw: 0,
          pitch: (49 * Math.PI) / 180,
          fov: 28,
        });
        __papercraft.step(5);
      },
      { x, y, z, distance },
    );
  }
  await view(0, 3.2, -15.3, 44);
  await p.screenshot({ path: dir + "/waterfall-1080.png" });
  console.log("Captured curved waterfall / paper foam");
  const before = await p.evaluate(() => ({
    positions: Array.from(songMo.riverLife.waterEffects.falls.positions),
    camera: songMo.camera.spec.position.toArray(),
  }));
  await p.evaluate(() => __papercraft.step(0.7));
  const after = await p.evaluate(() => ({
    positions: Array.from(songMo.riverLife.waterEffects.falls.positions),
    camera: songMo.camera.spec.position.toArray(),
  }));
  assert.ok(
    after.positions.filter((n, i) => Math.abs(n - before.positions[i]) > 0.001)
      .length > 1000,
  );
  assert.ok(
    Math.hypot(...after.camera.map((n, i) => n - before.camera[i])) < 0.1,
  );
  await p.screenshot({ path: dir + "/waterfall-flow-1080.png" });
  await view(0, 6.3, -35, 44);
  await p.screenshot({ path: dir + "/upper-flow-1080.png" });
  const x = await p.evaluate(() => {
    const z = 85;
    return Math.sin(z * 0.13) * 2.3 + Math.sin(z * 0.28 + 0.5) * 0.8 + 1.4;
  });
  await view(x, 0.15, 85, 39);
  await p.screenshot({ path: dir + "/lower-flow-1080.png" });
  const still = await p.evaluate(() => ({
    standing: [...songMo.actors].map(([id, a]) => [
      id,
      a.pos.toArray(),
      a.currentSeatId,
    ]),
    seed: songMo.game.seed,
    scores: songMo.game.players.map((p) => [p.id, p.score, p.fishingXP]),
  }));
  assert.deepEqual(still, {
    standing: scope.standing,
    seed: scope.seed,
    scores: scope.scores,
  });
  const id = 24;
  const seat = await p.evaluate(
    (id) => songMo.actors.get(id).pos.toArray(),
    id,
  );
  await view(seat[0] * 0.45, 1.5, seat[2], 36);
  await p.evaluate((id) => {
    if (
      !songMo.riverLife.start(
        songMo.actors.get(id),
        songMo.now(),
        songMo.fishCatalog[5],
      )
    )
      throw Error("splash fixture admission");
    __papercraft.step(1.85);
  }, id);
  const splash = await p.evaluate((id) => {
    const w = songMo.riverLife.waterEffects,
      r = songMo.riverLife.rigs.get(id);
    return {
      phase: r.phase,
      cycle: r.cycle.id,
      lock: songMo.game.bigFishLocked,
      pool: w.pool
        .filter((p) => p.on)
        .map((p) => ({
          x: p.x,
          y: p.y,
          z: p.z,
          strength: p.strength,
          at: p.at,
        })),
      matrices: Array.from(w.drops.instanceMatrix.array),
    };
  }, id);
  assert.equal(splash.phase, "fight");
  assert.ok(splash.lock && splash.pool.some((r) => r.z > 0));
  assert.ok(splash.matrices.some((n) => Math.abs(n) > 0.01));
  await p.screenshot({ path: dir + "/fishing-splash-1080.png" });
  await p.evaluate(() => __papercraft.step(8));
  assert.equal(await p.evaluate(() => songMo.game.bigFishLocked), false);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("http://localhost:3002/", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => window.__papercraft?.ready);
  await p.evaluate(() => {
    songMo.director.setMode("MANUAL");
    __papercraft.restart();
    __papercraft.step(15);
    Object.assign(songMo.camera.goal, {
      x: 0,
      y: 3.2,
      z: -15.3,
      distance: 44,
      yaw: 0,
      pitch: (49 * Math.PI) / 180,
      fov: 28,
    });
    __papercraft.step(5);
  });
  await p.locator("#cinema").click();
  await p.screenshot({ path: dir + "/waterfall-390.png" });
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    dir + "/browser.json",
    JSON.stringify(
      {
        scope,
        splash,
        changedFallCoordinates: after.positions.filter(
          (n, i) => Math.abs(n - before.positions[i]) > 0.001,
        ).length,
        errors,
      },
      null,
      2,
    ),
  );
  await b.close();
  console.log(
    "Passed paper water, animated geometry, pooled splash, unchanged 445 landscape props/60 seats/8 upper/gameplay and locked camera, 1080x1920 and 390x844",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
