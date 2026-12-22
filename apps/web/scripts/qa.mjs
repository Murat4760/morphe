import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const base = "http://localhost:3311";
const root = path.resolve(import.meta.dirname, "..");
const qa = path.join(root, ".qa");
fs.mkdirSync(qa, { recursive: true });

const piiFile = path.join(root, "..", "..", ".scratch", "pii-patterns.txt");
const patterns = (fs.existsSync(piiFile) ? fs.readFileSync(piiFile, "utf8") : "")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);
const pii = new RegExp([...patterns, "\\u20ba"].join("|"), "i");

const kitIds = JSON.parse(fs.readFileSync(path.join(root, "..", "..", "catalog", "kits.json"), "utf8")).kits.map((k) => "/kits/" + k.id.toLowerCase());
const routes = ["/", "/kits", "/kits/ui-01", "/kits/css-01", "/kits/tool-03", "/references", "/about", "/robots.txt", ...kitIds.filter((k) => !["/kits/ui-01", "/kits/css-01", "/kits/tool-03"].includes(k)), "/no-such-page"];
console.log("path | status | x-robots-tag | iframe | pii");
for (const r of routes) {
  const res = await fetch(base + r);
  const html = await res.text();
  console.log(`${r} | ${res.status} | ${res.headers.get("x-robots-tag")} | ${/<iframe/i.test(html) ? "FOUND" : "none"} | ${pii.test(html) ? "MATCH" : "clean"}`);
}

const browser = await chromium.launch();
console.log("\npath | width | scrollWidth | clientWidth");
for (const width of [375, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  for (const r of ["/", "/kits", "/kits/ui-01", "/kits/css-01", "/references"]) {
    await page.goto(base + r, { waitUntil: "networkidle" });
    const m = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    const name = `${r === "/" ? "home" : r.slice(1).replace(/\//g, "-")}-${width}.png`;
    await page.screenshot({ path: path.join(qa, name), fullPage: true });
    console.log(`${r} | ${width} | ${m.s} | ${m.c}${m.s > m.c ? " OVERFLOW" : ""}`);
  }
  await page.close();
}
await browser.close();
