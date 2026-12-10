const { chromium } = require("@playwright/test"),
  fs = require("fs"),
  assert = require("node:assert/strict");
(async () => {
  const dir = "frames/stage3";
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({
      executablePath: "/usr/bin/chromium",
      headless: true,
      args: ["--no-sandbox"],
    }),
    p = await b.newPage({ viewport: { width: 1080, height: 1920 } }),
    errors = [];
  p.setDefaultTimeout(180000);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("ERROR", e.message);
  });
  await p.addInitScript(() => {
    if (!localStorage.getItem("songmo-v1"))
      localStorage.setItem(
        "songmo-v1",
        JSON.stringify({
          players: Array.from({ length: 60 }, (_, id) => ({
            id,
            name: id === 7 ? "Huyết Ảnh" : "Khách " + id,
            score: id < 8 ? 20000 - id * 1000 : 0,
            catches: [],
            rodId: id === 7 ? "divine-dragon" : "bamboo",
            unlockedRods: ["bamboo", "jade", "cloud-dragon", "divine-dragon"],
            fishingXP: 25000,
            skinId: id === 7 ? "blood-reaper" : "classic",
            rodSkinId: id === 7 ? "blood-scythe" : "classic",
          })),
          threshold: 1000,
          slots: 8,
          seatingConfigVersion: 1,
          me: null,
          paused: true,
        }),
      );
  });
  await p.goto("http://localhost:3002/?size=1080x1920", {
    waitUntil: "domcontentloaded",
  });
  await p.waitForFunction(() => window.__papercraft?.ready);
  await require("./browser-success-fixture.cjs")(p);
  await p.evaluate(() => {
    __papercraft.restart();
    __papercraft.step(15);
    songMo.director.setMode("OVERVIEW");
    songMo.camera.overviewPath.relocate(-34);
    __papercraft.step(4);
  });
  assert.equal(await p.evaluate(() => songMo.seating.occupancy().used), 8);
  await p.locator("#cinema").click();
  await p.evaluate(() => __papercraft.step(3));
  await p.screenshot({ path: dir + "/upper-overview.png" });
  console.log("Rendered 60 players / eight upper bays");
  const results = [];
  for (let id = 0; id < 8; id++) {
    await p.evaluate((id) => {
      songMo.director.setMode("AUTO");
      songMo.director.overview(songMo.now());
      const a = songMo.actors.get(id),
        t = songMo.now();
      if (!songMo.riverLife.start(a, t, songMo.fishCatalog[17]))
        throw Error("admission " + id);
      const c = songMo.riverLife.rigs.get(id).cycle;
      songMo.director.request(id, "big-fish", t, { cycleId: c.id, cycleAt: t });
      __papercraft.step(6.3);
    }, id);
    const r = await p.evaluate((id) => {
      const a = songMo.actors.get(id),
        r = songMo.riverLife.rigs.get(id),
        seat = songMo.seating.seat(a.currentSeatId),
        tip = a.rodMount.current.tip.getWorldPosition(a.pos.clone()),
        wire = a.group.localToWorld(
          a.pos
            .clone()
            .fromBufferAttribute(a.line.geometry.attributes.position, 0),
        );
      return {
        id,
        seat: seat.id,
        pos: a.pos.toArray(),
        phase: r.phase,
        zone: r.cycle.zoneSnapshot,
        shot: songMo.director.shot?.id,
        outside: songMo.camera.metrics.outside,
        gap: tip.distanceTo(wire),
        occluded: songMo.camera.metrics.occluded,
        lock: songMo.game.bigFishLocked,
      };
    }, id);
    assert.equal(r.zone, "UPPER_WATERFALL");
    assert.equal(r.phase, "display");
    assert.equal(r.shot, id);
    assert.equal(r.outside, 0);
    assert.equal(r.occluded, false);
    assert.ok(r.gap < 1e-5 && r.lock);
    assert.ok(Math.abs(r.pos[1] - 6.3) < 0.001);
    if ([0, 3, 6, 7].includes(id))
      await p.screenshot({ path: dir + "/upper-catch-" + id + ".png" });
    results.push(r);
    await p.evaluate(() => __papercraft.step(3));
    console.log("Passed upper catch " + id);
  }
  // Retain all positions during rank changes inside Top 8, then defer a genuine exchange through a big cycle.
  const stable = await p.evaluate(() => {
    const before = [...songMo.seating.states].map(([id, s]) => [
      id,
      s.currentSeatId,
    ]);
    songMo.game.points(5, 1800);
    __papercraft.step(3);
    return (
      JSON.stringify(before) ===
      JSON.stringify(
        [...songMo.seating.states].map(([id, s]) => [id, s.currentSeatId]),
      )
    );
  });
  assert.ok(stable);
  await p.evaluate(() => {
    const a = songMo.actors.get(7),
      t = songMo.now();
    if (!songMo.riverLife.start(a, t, songMo.fishCatalog[5]))
      throw Error("busy fixture");
    songMo.game.points(8, 35000);
    __papercraft.step(2);
  });
  assert.equal(
    await p.evaluate(() => songMo.actors.get(7).currentSeatId),
    "upper-7",
  );
  assert.equal(await p.evaluate(() => songMo.game.bigFishLocked), true);
  await p.evaluate(() => __papercraft.step(14));
  await p.screenshot({ path: dir + "/upper-exchange.png" });
  await p.evaluate(() => __papercraft.step(100, 20));
  assert.equal(
    await p.evaluate(() => songMo.actors.get(8).actualZone),
    "UPPER_WATERFALL",
  );
  assert.equal(
    await p.evaluate(() => songMo.actors.get(7).actualZone),
    "LOWER_RIVER",
  );
  assert.equal(
    await p.evaluate(
      () =>
        [...songMo.seating.states.values()].filter((s) => s.status !== "seated")
          .length,
    ),
    0,
  );
  console.log("Passed deferred big-fish exchange");
  await p.locator("#exitCinema").click();
  await p.locator("#settings").click();
  assert.equal(await p.locator("#slots").getAttribute("max"), "8");
  await p.locator("#slots").fill("3");
  await p.locator("#saveSettings").click();
  await p.evaluate(() => __papercraft.step(400, 20));
  assert.equal(await p.evaluate(() => songMo.seating.occupancy().used), 3);
  const newcomer = await p.evaluate(() => {
    const old = [...songMo.seating.states]
      .filter(([id]) => id !== 59)
      .map(([id, s]) => [id, s.currentSeatId]);
    songMo.game.players = songMo.game.players.filter((p) => p.id !== 59);
    const id = songMo.event({ type: "join", name: "Khách mới" });
    __papercraft.step(4);
    if (!songMo.seating.ready(id)) throw Error("new join is not seated");
    for (const [oldId, seat] of old)
      if (songMo.seating.states.get(oldId).currentSeatId !== seat)
        throw Error("join displaced " + oldId);
    return id;
  });
  assert.equal(await p.evaluate(() => songMo.game.players.length), 60);
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => window.__papercraft?.ready);
  assert.equal(await p.evaluate(() => songMo.game.slots), 3);
  await p.evaluate(() => {
    __papercraft.restart();
    __papercraft.step(15);
  });
  assert.equal(await p.evaluate(() => songMo.seating.stairs.size), 0);
  assert.equal(
    await p.evaluate(
      () =>
        [...songMo.seating.seats.values()].filter((s) => s.reservedBy !== null)
          .length,
    ),
    0,
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    dir + "/browser.json",
    JSON.stringify({ results, errors }, null, 2),
  );
  await b.close();
  console.log(
    "Passed extended upper river, eight big-fish showcases, stable seats, deferred demotion, settings/reload/restart and no page errors",
  );
})();
