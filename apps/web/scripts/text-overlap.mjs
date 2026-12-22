// Finds text that overlaps other text in each item's demo frame.
// Usage: node scripts/text-overlap.mjs <base-url> [ITEM-ID ...]
// Prints one line per overlap and writes ../../docs/qa/text-overlap.json.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const base = (process.argv[2] || "http://127.0.0.1:4199").replace(/\/$/, "");
const webRoot = path.resolve(import.meta.dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(webRoot, "../../catalog/library-manifest.json"), "utf8")).items;
const wanted = process.argv.slice(3).map((id) => id.toUpperCase());
const items = manifest.filter((m) => fs.existsSync(path.join(webRoot, "library/items", m.id.toLowerCase(), "item.json")) && (!wanted.length || wanted.includes(m.id)));
const sizes = [{ width: 640, height: 480 }, { width: 360, height: 270 }];

function findOverlaps() {
  const root = document.querySelector("[data-frame-item]") || document.body;
  const boxes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim();
    if (text.length < 2) continue;
    const el = node.parentElement;
    if (!el || el.closest("[aria-hidden='true'], .sr-only, [hidden]")) continue;
    let hidden = false;
    for (let e = el; e && e !== root.parentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      const tiny = e.getBoundingClientRect().width <= 2 || e.getBoundingClientRect().height <= 2;
      const clipped = s.clip !== "auto" || s.clipPath !== "none" || (tiny && s.overflow !== "visible");
      if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) < 0.15 || clipped) { hidden = true; break; }
    }
    if (hidden) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 4 || r.height < 4) continue;
      boxes.push({ text: text.slice(0, 40), el, r: { x: r.left, y: r.top, w: r.width, h: r.height } });
    }
  }
  const out = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.x + a.r.w, b.r.x + b.r.w) - Math.max(a.r.x, b.r.x);
      const h = Math.min(a.r.y + a.r.h, b.r.y + b.r.h) - Math.max(a.r.y, b.r.y);
      if (w <= 2 || h <= 2) continue;
      const share = (w * h) / Math.min(a.r.w * a.r.h, b.r.w * b.r.h);
      if (share > 0.2) out.push({ a: a.text, b: b.text, share: Math.round(share * 100) });
    }
  }
  return out;
}

const browser = await chromium.launch();
const report = {};
for (const size of sizes) {
  const page = await browser.newPage({ viewport: size });
  for (const item of items) {
    try {
      await page.goto(`${base}/library/frame/${item.id.toLowerCase()}`, { waitUntil: "load" });
      await page.locator("[data-preview-loading]").waitFor({ state: "detached", timeout: 15_000 }).catch(() => {});
      await page.waitForTimeout(1800);
      const hits = await page.evaluate(findOverlaps);
      if (hits.length) {
        const key = `${item.id}@${size.width}`;
        report[key] = hits.slice(0, 6);
        console.log(`${key}: ${hits.length} overlap(s): ${hits.slice(0, 3).map((h) => `"${h.a}" x "${h.b}" (${h.share}%)`).join("; ")}`);
      }
    } catch (error) {
      console.log(`${item.id}@${size.width}: ERROR ${String(error).slice(0, 120)}`);
    }
  }
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(webRoot, "../../docs/qa/text-overlap.json"), JSON.stringify(report, null, 2) + "\n");
console.log(`${Object.keys(report).length} item-size pairs with overlapping text`);
