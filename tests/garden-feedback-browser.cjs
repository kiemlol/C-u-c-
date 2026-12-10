const { chromium } = require("@playwright/test"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const dir = "frames/garden-feedback";
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({
      viewport: { width: 1080, height: 1920 },
    }),
    errors = [];
  page.setDefaultTimeout(180000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() =>
    localStorage.setItem(
      "songmo-v1",
      JSON.stringify({
        players: Array.from({ length: 60 }, (_, id) => ({
          id,
          name: id === 7 ? "Huyết Ảnh" : "Khách " + id,
          score: id < 8 ? 20000 - id * 1000 : 0,
          catches: [],
          skinId: id === 7 ? "blood-reaper" : "classic",
          rodSkinId: id === 7 ? "blood-scythe" : "classic",
        })),
        slots: 8,
        seatingConfigVersion: 1,
        threshold: 1000,
        me: null,
        paused: true,
      }),
    ),
  );
  await page.goto("http://localhost:3002/?size=1080x1920", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => window.__papercraft?.ready);
  await page.evaluate(() => {
    songMo.director.setMode("OVERVIEW");
    __papercraft.restart();
    __papercraft.step(15);
    songMo.camera.overviewPath.relocate(-34);
    __papercraft.step(5);
  });
  await page.locator("#cinema").click();
  await page.evaluate(() => __papercraft.step(2));
  const environment = await page.evaluate(() => {
    let pads = 0;
    const gardens = [];
    __papercraft.scene.traverse((o) => {
      if (o.name === "upper-fishing-bay") pads++;
      if (o.userData.garden) gardens.push(o.userData.garden);
    });
    return {
      pads,
      gardens,
      upper: songMo.seating.occupancy(),
      players: songMo.game.players.length,
      upperStanding: [...songMo.actors.values()]
        .filter((a) => a.actualZone === "UPPER_WATERFALL")
        .map((a) => ({
          y: a.pos.y,
          stance: a.group.userData.stance,
          seat: a.currentSeatId,
        })),
    };
  });
  assert.equal(environment.pads, 0);
  assert.equal(environment.upper.used, 8);
  assert.equal(environment.players, 60);
  assert.ok(
    environment.upperStanding.every(
      (a) => a.y === 6.3 && a.stance === "standing",
    ),
  );
  assert.equal(
    environment.gardens.filter((i) => i.y < 1 && i.kind === "tree").length,
    72,
  );
  assert.equal(
    environment.gardens.filter((i) => i.y > 2 && i.kind === "tree").length,
    2,
  );
  await page.screenshot({ path: dir + "/upper-garden-1080.png" });
  console.log("Captured planted upper river without fishing platforms");
  await page.evaluate(() => {
    songMo.camera.overviewPath.relocate(130);
    __papercraft.step(5);
  });
  await page.screenshot({ path: dir + "/lower-bank-1080.png" });
  await page.evaluate(() => {
    const c = songMo.camera;
    c.overviewRoam.reset();
    songMo.director.setMode("AUTO");
    const tick = songMo.director.tick.bind(songMo.director);
    window.gardenWideSamples = [];
    songMo.director.tick = (...args) => {
      const shot = tick(...args);
      if (c.wideView.active)
        gardenWideSamples.push({
          t: args[0],
          serial: c.overviewRoam.serial,
          range: c.spec.position.distanceTo(c.spec.lookAt),
          held: c.wideView.distance,
          fov: c.goal.fov,
          z: c.spec.lookAt.z,
        });
      return shot;
    };
    __papercraft.step(24);
  });
  const wide = await page.evaluate(() => ({
    visits: songMo.camera.overviewRoam.serial,
    ids: [...songMo.camera.overviewRoam.visits.keys()],
    samples: gardenWideSamples,
    shot: songMo.director.shot,
    config: songMo.camera.overviewRoam.config,
  }));
  assert.ok(wide.visits >= 4 && wide.visits <= 6);
  assert.ok(wide.ids.length >= 4);
  assert.equal(wide.shot, null);
  assert.ok(
    wide.samples.every(
      (s) => s.fov === 28 && Math.abs(s.range - s.held) < 1e-6,
    ),
  );
  console.log(
    "Passed 24-second wide visits: " +
      wide.visits +
      " visits / " +
      wide.ids.length +
      " different players; no zoom",
  );
  await page.evaluate(() => {
    songMo.camera.overviewRoam.nextAt = Infinity;
    __papercraft.step(4);
  });
  await page.screenshot({ path: dir + "/random-wide-1080.png" });
  const serial = wide.visits;
  await page.evaluate(() => {
    songMo.director.setMode("MANUAL");
    __papercraft.step(8);
    songMo.director.setMode("OVERVIEW");
    __papercraft.step(8);
  });
  assert.equal(
    await page.evaluate(() => songMo.camera.overviewRoam.serial),
    serial,
  );
  // Phone-sized normal HUD and Cinema retain the planted banks and fixed upper seats.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:3002/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__papercraft?.ready);
  await page.evaluate(() => {
    songMo.director.setMode("OVERVIEW");
    __papercraft.restart();
    __papercraft.step(15);
    songMo.camera.overviewPath.relocate(130);
    __papercraft.step(5);
  });
  await page.screenshot({ path: dir + "/lower-hud-390.png" });
  await page.locator("#cinema").click();
  await page.evaluate(() => __papercraft.step(2));
  await page.screenshot({ path: dir + "/lower-cinema-390.png" });
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    dir + "/browser.json",
    JSON.stringify({ environment, wide, errors }, null, 2),
  );
  await browser.close();
  console.log(
    "Passed upper/lower planted banks, no pads, 60/8 seats, wide cadence, held physical range, Manual/Overview Lock and 390x844 HUD/Cinema",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
