const { chromium } = require("@playwright/test"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const dir = "frames/paper-water/video";
  fs.mkdirSync(dir, { recursive: true });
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
        players: Array.from({ length: 12 }, (_, id) => ({
          id,
          name: "Khách " + id,
          score: 0,
          catches: [],
        })),
        slots: 8,
        seatingConfigVersion: 1,
        threshold: 1000,
        paused: true,
        me: null,
      }),
    ),
  );
  await p.goto("http://localhost:3002/?size=540x960", {
    waitUntil: "domcontentloaded",
  });
  await p.waitForFunction(() => window.__papercraft?.ready);
  await require("./browser-success-fixture.cjs")(p);
  await p.evaluate(() => {
    songMo.director.setMode("MANUAL");
    __papercraft.restart();
    __papercraft.step(15);
  });
  await p.locator("#cinema").click();
  let frame = 0;
  async function view(x, y, z, distance) {
    await p.evaluate(
      (v) => {
        Object.assign(songMo.camera.goal, {
          ...v,
          yaw: 0,
          pitch: (49 * Math.PI) / 180,
          fov: 28,
        });
        __papercraft.step(5);
      },
      { x, y, z, distance },
    );
  }
  async function capture(seconds) {
    for (let i = 0; i < seconds * 8; i++) {
      await p.evaluate(() => __papercraft.step(0.125));
      await p.screenshot({
        path: dir + "/" + String(frame++).padStart(3, "0") + ".png",
      });
    }
  }
  await view(0, 3.2, -15.3, 44);
  await capture(3);
  await view(0, 6.3, -34, 37);
  await capture(2);
  const seat = await p.evaluate(() => songMo.actors.get(9).pos.toArray());
  await view(seat[0] * 0.4, 1.5, seat[2], 35);
  await p.evaluate(() => {
    if (
      !songMo.riverLife.start(
        songMo.actors.get(9),
        songMo.now(),
        songMo.fishCatalog[5],
      )
    )
      throw Error("video fish admission");
  });
  await capture(3);
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "frames/paper-water/video.json",
    JSON.stringify(
      {
        frames: frame,
        fps: 8,
        seconds: 8,
        size: [540, 960],
        segments: ["waterfall:3", "upper-flow:2", "fishing-splash:3"],
        errors,
      },
      null,
      2,
    ),
  );
  await b.close();
  console.log(
    "Captured 64 frames: curved waterfall, upper paper flow and fishing splash at original trigger timing.",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
