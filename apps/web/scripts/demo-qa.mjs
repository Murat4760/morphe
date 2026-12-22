import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { demos, liveKits } from "./demo-actions.mjs";

const base = process.argv[2] || "http://localhost:3311";
const qa = path.resolve(import.meta.dirname, "..", ".qa");
fs.mkdirSync(qa, { recursive: true });

const actions = Object.fromEntries(liveKits.map((id) => [id, demos[id].act]));

const browser = await chromium.launch({ args: (process.env.QA_CHROMIUM_ARGS || "").split(" ").filter(Boolean) });
console.log("page | width | console/page errors | bay visible | interaction | scrollWidth/clientWidth");
for (const width of [1280, 375]) {
  for (const id of Object.keys(actions)) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 140)));
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message.slice(0, 140)));
    await page.goto(`${base}/kits/${id.toLowerCase()}`, { waitUntil: "networkidle" });
    const bay = page.locator("#demo").locator("xpath=..").locator(".shelf");
    await bay.waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    await demos[id].control(page).first().waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    const visible = await bay.isVisible();
    let interaction = "yes";
    try {
      await actions[id](page);
      await page.waitForTimeout(id === "ENG-02" ? 800 : 1500);
      if (id === "ENG-02" && !(await page.locator(".driver-popover").isVisible())) interaction = "no (no popover)";
    } catch (e) {
      interaction = "no: " + e.message.split("\n")[0].slice(0, 100);
    }
    await bay.scrollIntoViewIfNeeded().catch(() => {});
    await page.screenshot({ path: path.join(qa, `demo-${id.toLowerCase()}-${width}.png`) });
    const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    console.log(`${id} | ${width} | ${errors.length ? errors.join(" ;; ") : "none"} | ${visible} | ${interaction} | ${m.s}/${m.c}`);
    await page.close();
  }
}
for (const p of ["/kits/ui-05", "/kits"]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 140)));
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message.slice(0, 140)));
  await page.goto(base + p, { waitUntil: "networkidle" });
  console.log(`${p} | 1280 | ${errors.length ? errors.join(" ;; ") : "none"}`);
  await page.close();
}
await browser.close();
