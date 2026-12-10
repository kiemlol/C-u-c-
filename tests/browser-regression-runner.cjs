const { spawn } = require("node:child_process"),
  fs = require("fs");
const allFiles = [
  "paper-terrain-browser.cjs",
  "paper-water-browser.cjs",
  "garden-feedback-browser.cjs",
  "upper-dock-browser.cjs",
  "reaper-browser.cjs",
  "big-fish-tug-1080.cjs",
  "big-fish-tug-browser.cjs",
  "camera-feedback-v4-browser.cjs",
  "camera-feedback-v4-ui.cjs",
  "puppet-2d-browser.cjs",
  "puppet-2d-formats.cjs",
  "fishing-v2-browser.cjs",
  "fishing-v2-extra-browser.cjs",
  "fishing-v2-upgrade-browser.cjs",
  "cinematic-stress.cjs",
  "browser.cjs",
  "characters-browser.cjs",
  "river-browser.cjs",
  "room-browser.cjs",
  "framing-browser.cjs",
  "cinematic-browser.cjs",
  "overview-v3-browser.cjs",
  "camera-feedback-browser.cjs",
  "camera-variety-browser.cjs",
  "overview-session-browser.cjs",
  "rare-fish-browser.cjs",
];
const requested = process.env.BROWSER_TESTS?.split(",").map((s) => s.trim());
if (requested?.some((name) => !allFiles.includes(name)))
  throw new Error("Unknown BROWSER_TESTS entry");
const files = requested || allFiles;
const output =
  process.env.BROWSER_RESULTS_DIR || "frames/fishing-v2/regression";
fs.mkdirSync(output, { recursive: true });
let next = 0;
const results = [];
async function worker() {
  while (next < files.length) {
    const file = files[next++],
      at = Date.now();
    console.log("Starting " + file);
    await new Promise((resolve) => {
      const stream = fs.createWriteStream(output + "/" + file + ".log"),
        child = spawn(process.execPath, ["tests/" + file], {
          env: { ...process.env, TEST_BASE_URL: "http://localhost:3002" },
          stdio: ["ignore", "pipe", "pipe"],
        }),
        timeout = setTimeout(() => child.kill("SIGTERM"), 1800000);
      child.stdout.on("data", (d) => stream.write(d));
      child.stderr.on("data", (d) => stream.write(d));
      child.on("error", (e) => stream.write(e.message));
      child.on("close", (code) => {
        clearTimeout(timeout);
        stream.end();
        const result = {
          file,
          exitCode: code,
          seconds: (Date.now() - at) / 1000,
        };
        results.push(result);
        console.log(JSON.stringify(result));
        resolve();
      });
    });
  }
}
(async () => {
  await Promise.allSettled(
    Array.from(
      { length: Math.min(2, Number(process.env.BROWSER_WORKERS) || 2) },
      () => worker(),
    ),
  );
  results.sort((a, b) => files.indexOf(a.file) - files.indexOf(b.file));
  fs.writeFileSync(output + "/results.json", JSON.stringify(results, null, 2));
  process.exitCode = results.some((r) => r.exitCode !== 0) ? 1 : 0;
})();
