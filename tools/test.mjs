// End-to-end test of every graphic in a real browser, following the OGraf lifecycle:
// load -> playAction -> updateAction -> customAction(s) -> playAction (to end) -> dispose.
// With --thumbnails, also writes graphics/<name>/thumbnail.png (1280x720).
import { chromium } from "playwright";
import { readFileSync, readdirSync } from "node:fs";
import { server } from "./serve.mjs";

const thumbnails = process.argv.includes("--thumbnails");
const graphics = readdirSync("graphics").filter((n) => !n.includes("."));
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/favicon.ico") && errors.push(`${r.status()} ${r.url()}`));
await page.goto(`${base}/preview/`);
await page.waitForFunction(() => window.nx && window.nx.current);

let failed = 0;
for (const name of graphics) {
  const file = readdirSync(`graphics/${name}`).find((f) => f.endsWith(".ograf.json"));
  const manifest = JSON.parse(readFileSync(`graphics/${name}/${file}`, "utf8"));
  const check = (label, r, expectStep) => {
    const ok = r && r.statusCode >= 200 && r.statusCode < 300 && (expectStep === undefined || r.currentStep === expectStep);
    if (!ok) { failed++; console.error(`FAIL ${name} ${label}: ${JSON.stringify(r)}`); }
  };
  await page.evaluate((n) => window.nx.select(n), name);
  await page.waitForTimeout(300);
  check("play", await page.evaluate(() => window.nx.current.playAction({})), 0);
  await page.waitForTimeout(2200);
  if (thumbnails) {
    const box = await page.locator("#screen").boundingBox();
    await page.screenshot({ path: `graphics/${name}/thumbnail.png`, clip: { x: Math.ceil(box.x) + 1, y: Math.ceil(box.y) + 1, width: 1280, height: 720 } });
  }
  check("update", await page.evaluate(() => window.nx.current.updateAction({ data: {} })));
  check("update-skip", await page.evaluate(() => window.nx.current.updateAction({ data: {}, skipAnimation: true })));
  for (const a of manifest.customActions || []) {
    const payload = a.schema ? { time: "5:00" } : {};
    check(`custom ${a.id}`, await page.evaluate(([id, p]) => window.nx.current.customAction({ id, payload: p }), [a.id, payload]));
  }
  check("unknown-custom-404", { statusCode: (await page.evaluate(() => window.nx.current.customAction({ id: "nope" }))).statusCode === 404 ? 200 : 500 });
  // Interrupt: play-out while play-in still running must not throw.
  await page.evaluate(() => { const g = window.nx.current; g.stopAction({}); return g.playAction({ goto: 0 }); });
  check("play-to-end", await page.evaluate(() => window.nx.current.playAction({})), undefined);
  check("stop", await page.evaluate(() => window.nx.current.stopAction({ skipAnimation: true })));
  console.log(`ok   ${name}`);
}
const real = errors.filter((e) => !e.startsWith("Failed to load resource"));
if (real.length) { failed++; console.error("Browser errors:\n  " + real.join("\n  ")); }
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
