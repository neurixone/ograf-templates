// Renders docs/showcase.png (1920x1080) and docs/social-preview.png (1280x640).
import { chromium } from "playwright";
import { server } from "./serve.mjs";
await new Promise((r) => server.listen(0, r));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(`http://localhost:${server.address().port}/preview/showcase.html`);
await page.waitForFunction(() => window.showcaseReady);
await page.evaluate(() => window.showcaseReady);
await page.screenshot({ path: "docs/showcase.png" });
await page.setViewportSize({ width: 1280, height: 720 });
await page.waitForTimeout(300);
await page.screenshot({ path: "docs/social-preview.png", clip: { x: 0, y: 40, width: 1280, height: 640 } });
await browser.close();
server.close();
