import fs from "node:fs";
import path from "node:path";

const base = new URL(process.argv[2] || "http://localhost:3311");
const outDir = path.resolve(import.meta.dirname, "..", "..", "..", "docs", "qa");
const BOT = /just a moment|attention required|security checkpoint|verify you are human/i;

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const attrs = (html, tag, attr) => {
  const out = [];
  const re = new RegExp(`<${tag}\\b[^>]*?\\s${attr}="([^"]*)"`, "gi");
  for (let m; (m = re.exec(html)); ) out.push(decode(m[1]));
  return out;
};

const seen = new Map();
const queue = ["/"];
const queued = new Set(["/"]);
const internal = new Map();
const external = new Map();
let pages = 0;

while (queue.length) {
  const p = queue.shift();
  const res = await fetch(new URL(p, base), { redirect: "follow" }).catch((e) => ({ status: 0, error: e.message }));
  internal.set(p, { status: res.status, from: seen.get(p) ?? "(start)" });
  if (res.status !== 200) continue;
  if (!/text\/html/.test(res.headers.get("content-type") || "")) continue;
  pages++;
  const html = await res.text();
  const found = [...attrs(html, "a", "href").map((u) => [u, "a"]), ...attrs(html, "img", "src").map((u) => [u, "img"])];
  for (const [raw, kind] of found) {
    if (/^(mailto:|tel:|javascript:|#|data:)/i.test(raw)) continue;
    let u;
    try {
      u = new URL(raw, new URL(p, base));
    } catch {
      continue;
    }
    u.hash = "";
    if (u.origin === base.origin) {
      const key = u.pathname + u.search;
      if (!seen.has(key)) seen.set(key, p);
      if (!queued.has(key)) {
        queued.add(key);
        queue.push(key);
      }
    } else if (/^https?:$/.test(u.protocol)) {
      const key = u.href;
      if (!external.has(key)) external.set(key, { from: p, kind });
    }
  }
}

async function checkExternal([url, info]) {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000) });
    let status = "ok";
    let note = `HTTP ${res.status}`;
    if ([401, 403, 429].includes(res.status)) status = "blocked";
    else if (res.status >= 400) status = "broken";
    else if (/text\/html/.test(res.headers.get("content-type") || "")) {
      const text = (await res.text()).slice(0, 30000);
      if (BOT.test(text)) {
        status = "blocked";
        note += ", bot check page";
      }
    }
    return { url, ...info, status, note };
  } catch (e) {
    return { url, ...info, status: "broken", note: `network error: ${e.cause?.code || e.message}` };
  }
}

const entries = [...external];
const results = [];
for (let i = 0; i < entries.length; i += 6) results.push(...(await Promise.all(entries.slice(i, i + 6).map(checkExternal))));

const internalBroken = [...internal].filter(([, v]) => v.status !== 200);
const count = (s) => results.filter((r) => r.status === s).length;
const bad = results.filter((r) => r.status !== "ok");
const date = new Date().toISOString().slice(0, 10);
const cell = (s) => String(s).replace(/\|/g, "\\|");

const md = [
  "# Link check",
  "",
  `Date: ${date}`,
  `Base URL: ${base.origin}`,
  "",
  `- Internal: ${internal.size} URLs checked (${pages} pages crawled), ${internal.size - internalBroken.length} ok, ${internalBroken.length} broken.`,
  `- External: ${results.length} unique URLs, ${count("ok")} ok, ${count("blocked")} blocked (401, 403, 429 or a bot check; not counted as broken), ${count("broken")} broken.`,
  "",
  "## Non-ok links",
  "",
  bad.length + internalBroken.length === 0
    ? "None."
    : [
        "| Link | Class | Detail | Found on |",
        "| --- | --- | --- | --- |",
        ...internalBroken.map(([u, v]) => `| ${cell(u)} | broken (internal) | HTTP ${v.status} | ${cell(v.from)} |`),
        ...bad.map((r) => `| ${cell(r.url)} | ${r.status} | ${cell(r.note)} | ${cell(r.from)} |`),
      ].join("\n"),
  "",
].join("\n");

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "linkcheck.md"), md);
console.log(md);
process.exit(internalBroken.length ? 1 : 0);
