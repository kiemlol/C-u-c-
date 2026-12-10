const { chromium } = require("@playwright/test"),
  fs = require("fs"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
      executablePath: "/usr/bin/chromium",
      headless: true,
      args: ["--no-sandbox"],
    }),
    results = [],
    errors = [];
  for (const [label, url, slots] of [
    ["before", "http://localhost:3004", 6],
    ["after", "http://localhost:3002", 8],
  ]) {
    const p = await b.newPage({ viewport: { width: 540, height: 960 } });
    p.setDefaultTimeout(180000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(
      (slots) =>
        localStorage.setItem(
          "songmo-v1",
          JSON.stringify({
            players: Array.from({ length: 60 }, (_, id) => ({
              id,
              name: "P " + id,
              score: id < 8 ? 20000 - id * 1000 : 0,
              catches: [],
              rodId: ["bamboo", "jade", "cloud-dragon", "divine-dragon"][
                id % 4
              ],
              unlockedRods: ["bamboo", "jade", "cloud-dragon", "divine-dragon"],
              fishingXP: 25000,
              skinId: id === 7 ? "blood-reaper" : "classic",
              rodSkinId: id === 7 ? "blood-scythe" : "classic",
            })),
            threshold: 1000,
            slots,
            seatingConfigVersion: 1,
            me: null,
            paused: true,
          }),
        ),
      slots,
    );
    await p.goto(url + "/?size=540x960", { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => window.__papercraft?.ready);
    await require("./browser-success-fixture.cjs")(p);
    await p.evaluate(() => {
      __papercraft.restart();
      __papercraft.step(15);
      songMo.director.setMode("FOLLOW", 59);
      __papercraft.step(5);
      songMo.director.setMode("MANUAL");
      for (const a of songMo.actors.values())
        if (!songMo.riverLife.start(a, songMo.now(), songMo.fishCatalog[0]))
          throw Error("performance admission");
      __papercraft.step(2);
    });
    const sample = await p.evaluate(() => {
      const meshes = [],
        geometries = new Set(),
        materials = new Set();
      __papercraft.scene.traverse((o) => {
        if (o.isMesh) {
          meshes.push(o);
          geometries.add(o.geometry);
          for (const m of Array.isArray(o.material) ? o.material : [o.material])
            materials.add(m);
        }
      });
      return {
        buildMs: __papercraft.buildMs,
        meshes: meshes.length,
        uniqueGeometries: geometries.size,
        uniqueMaterials: materials.size,
        sharedGeometryFraction: 1 - geometries.size / meshes.length,
        upper:
          songMo.seating?.occupancy().used ??
          songMo.game.players.filter((p) => p.upper).length,
      };
    });
    const live = await p.evaluate(
      () =>
        new Promise((resolve) => {
          const begin = performance.now(),
            times = [];
          __papercraft.resume();
          let last = begin;
          function next(now) {
            times.push(now - last);
            last = now;
            if (now - begin < 6000) requestAnimationFrame(next);
            else {
              __papercraft.step(0);
              const sorted = times.slice(1).sort((a, b) => a - b);
              resolve({
                wallSeconds: (now - begin) / 1000,
                frames: times.length,
                fps: (times.length * 1000) / (now - begin),
                medianFrameMs: sorted[Math.floor(sorted.length / 2)],
                p95FrameMs: sorted[Math.floor(sorted.length * 0.95)],
                activeCycles: songMo.game.activeFishingCycles.size,
              });
            }
          }
          requestAnimationFrame(next);
        }),
    );
    results.push({ label, players: 60, slots, ...sample, ...live });
    await p.close();
    console.log(JSON.stringify(results.at(-1)));
  }
  assert.equal(results[1].upper, 8);
  assert.deepEqual(errors, []);
  fs.mkdirSync("frames/stage3", { recursive: true });
  fs.writeFileSync(
    "frames/stage3/performance.json",
    JSON.stringify(
      {
        renderer:
          "Headless Chromium / SwiftShader, Cloud CPU; not a phone FPS benchmark. Same downstream camera subject; original map supports six upper seats, new map eight.",
        results,
        errors,
      },
      null,
      2,
    ),
  );
  await b.close();
})();
