const { chromium } = require("@playwright/test"),
  fs = require("fs"),
  assert = require("node:assert/strict");
(async () => {
  const dir = "frames/stage3/video";
  fs.mkdirSync(dir, { recursive: true });
  for(const file of fs.readdirSync(dir))if(/^\d{3}\.png$/.test(file))fs.unlinkSync(dir+"/"+file);
  const b = await chromium.launch({
      executablePath: "/usr/bin/chromium",
      headless: true,
      args: ["--no-sandbox"],
    }),
    p = await b.newPage({ viewport: { width: 540, height: 960 } }),
    errors = [];
  p.setDefaultTimeout(180000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() =>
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
    ),
  );
  await p.goto("http://localhost:3002/?size=540x960", {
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
  await p.locator("#cinema").click();
  let frame = 0;
  const samples = [];
  async function capture(seconds) {
    for (let i = 0; i < seconds * 8; i++) {
      const s = await p.evaluate(() => {
        __papercraft.step(0.125);
        const a = songMo.actors.get(7),
          r = songMo.riverLife.rigs.get(7);
        return {
          t: songMo.now(),
          position: a.pos.toArray(),
          phase: r.phase,
          moving: a.moving,
          seat: a.currentSeatId,
        };
      });
      samples.push(s);
      await p.screenshot({
        path: dir + "/" + String(frame++).padStart(3, "0") + ".png",
      });
    }
  }
  await capture(2);
  await p.screenshot({ path: "frames/stage3/final-overview.png" });
  await p.evaluate(() => {
    songMo.director.setMode("AUTO");
    songMo.director.overview(songMo.now());
    const t = songMo.now(),
      a = songMo.actors.get(7);
    if (!songMo.riverLife.start(a, t, songMo.fishCatalog[17]))
      throw Error("capture admission");
    const c = songMo.riverLife.rigs.get(7).cycle;
    songMo.director.request(7, "big-fish", t, { cycleId: c.id, cycleAt: t });
  });
  await p.evaluate(()=>__papercraft.step(6));
  await capture(3);
  await p.screenshot({ path: "frames/stage3/final-recast.png" });
  await p.evaluate(() => {
    songMo.game.points(7,-4000);
    songMo.game.points(8, 35000);
    if(songMo.game.players.find(p=>p.id===7).upper)throw Error("descent fixture must lose upper eligibility");
    __papercraft.step(12);
    songMo.director.setMode("FOLLOW", 7);
    __papercraft.step(2);
  });
  await capture(3);
  await p.screenshot({ path: "frames/stage3/final-stairs.png" });
  assert.ok(samples.some((s) => s.position[1] > 0.2 && s.position[1] < 6.1));
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "frames/stage3/video.json",
    JSON.stringify(
      { fps: 8, seconds: 8, render: [540, 960], samples, errors },
      null,
      2,
    ),
  );
  await b.close();
  console.log(
    "Captured 8-second fixed-step upper overview, large-fish showcase/recast and stair descent with 60 players / 8 upper bays.",
  );
})();
