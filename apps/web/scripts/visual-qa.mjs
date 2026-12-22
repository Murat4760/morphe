import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { demos, liveKits } from "./demo-actions.mjs";

const base = (process.argv[2] || "http://localhost:3311").replace(/\/$/, "");
const out = path.resolve(import.meta.dirname, "..", ".qa", "live");
fs.mkdirSync(out, { recursive: true });

const widths = [1440, 768, 375];
const pages = [
  "/", "/kits", ...liveKits.map((id) => `/kits/${id.toLowerCase()}`),
  "/kits/css-01", "/references", "/about",
];


const demo = Object.fromEntries(liveKits.map((id) => [`/kits/${id.toLowerCase()}`, demos[id]]));


const slug = (p) => (p === "/" ? "home" : p.slice(1).replace(/\//g, "-"));
const browser = await chromium.launch({ args: ["--use-angle=d3d11"] });
const results = [];

const probe = await browser.newPage();
const renderer = await probe.evaluate(() => {
  const gl = document.createElement("canvas").getContext("webgl");
  if (!gl) return "no webgl";
  const e = gl.getExtension("WEBGL_debug_renderer_info");
  return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
});
await probe.close();

for (const p of pages) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const msgs = [];
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && msgs.push(`${m.type()}: ${m.text().slice(0, 160)}`));
    page.on("pageerror", (e) => msgs.push("pageerror: " + e.message.slice(0, 160)));
    const row = { page: p, width, msgs, ready: true, actionOk: null };
    await page.goto(base + p, { waitUntil: "networkidle" });
    const d = demo[p];
    if (d) row.ready = await d.control(page).first().waitFor({ state: "visible", timeout: 15000 }).then(() => true, () => false);
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    Object.assign(row, m);
    await page.screenshot({ path: path.join(out, `${slug(p)}-${width}.png`), fullPage: true });
    if (d) {
      try {
        await d.act(page);
        row.actionOk = true;
      } catch (e) {
        row.actionOk = false;
        row.actionErr = e.message.split("\n")[0].slice(0, 100);
      }
      await page.waitForTimeout(p === "/kits/eng-02" ? 900 : 2500);
      await page.screenshot({ path: path.join(out, `${slug(p)}-${width}-after.png`), fullPage: true });
    }
    results.push(row);
    console.log(`${p} ${width} ready=${row.ready} action=${row.actionOk} scroll=${m.s}/${m.c} msgs=${msgs.length}`);
    await page.close();
  }
}
await browser.close();
fs.writeFileSync(path.join(out, "results.json"), JSON.stringify({ base, renderer, results }, null, 2));
console.log("renderer:", renderer);
