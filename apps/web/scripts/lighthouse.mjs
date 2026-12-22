import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import lighthouse, { desktopConfig } from "lighthouse";

const base = new URL(process.argv[2] || "http://localhost:3311");
const outDir = path.resolve(import.meta.dirname, "..", "..", "..", "docs", "qa");
const pages = process.env.LH_PAGES ? process.env.LH_PAGES.split(",") : ["/", "/kits", "/kits/ui-01", "/kits/eng-01", "/references"];
const PORT = 9333;

const chrome = spawn(
  chromium.executablePath(),
  [`--remote-debugging-port=${PORT}`, "--headless=new", "--no-first-run", `--user-data-dir=${fs.mkdtempSync(path.join(process.env.TEMP || ".", "lh-"))}`, "about:blank"],
  { stdio: "ignore" },
);
await new Promise((r) => setTimeout(r, 2500));

const rows = [];
const details = [];
try {
  for (const p of pages) {
    for (const factor of ["mobile", "desktop"]) {
      const flags = { port: PORT, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility"] };
      const run = await lighthouse(new URL(p, base).href, flags, factor === "desktop" ? desktopConfig : undefined);
      const { categories, audits } = run.lhr;
      const perf = Math.round(categories.performance.score * 100);
      const a11y = Math.round(categories.accessibility.score * 100);
      rows.push(`| ${p} | ${factor} | ${perf} | ${a11y} |`);
      if (a11y < 100) {
        const failing = categories.accessibility.auditRefs
          .map((r) => audits[r.id])
          .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== "notApplicable" && a.scoreDisplayMode !== "informative");
        details.push(`- ${p} (${factor}): ${failing.map((a) => `\`${a.id}\` (${a.title})`).join(", ")}`);
      }
      console.log(p, factor, perf, a11y);
    }
  }
} finally {
  chrome.kill();
}

const md = [
  "# Lighthouse",
  "",
  `Date: ${new Date().toISOString().slice(0, 10)}`,
  `Base URL: ${base.origin}`,
  "",
  "| Page | Form factor | Performance | Accessibility |",
  "| --- | --- | --- | --- |",
  ...rows,
  "",
  "## Accessibility scores under 100",
  "",
  details.length ? details.join("\n") : "None.",
  "",
].join("\n");
if (!process.env.LH_PAGES) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "lighthouse.md"), md);
} else console.log(md);
