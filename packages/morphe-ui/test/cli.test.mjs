import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { run, parseArgs, parseSelection, DEFAULT_REF } from "../src/cli.mjs";
import { encode } from "../src/master-code.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

const marqueeJson = {
  id: "UI-11-018", n: 101, name: "Marquee", kit: "UI-11", category: "proof", slots: ["reviews", "wrapper"],
  trigger: "loop", weight: "light", heroEffect: false, deps: {}, files: ["component.tsx", "marquee.css"],
  source: { repo: "https://github.com/example/magic", commit: "a".repeat(40), path: "marquee.tsx" },
  licence: "MIT", goodFor: "Reviews strip.", changes: ["Add use client."],
};
const textJson = {
  id: "UI-01-001", n: 12, name: "Text effect", kit: "UI-01", category: "text", slots: ["text", "hero"],
  trigger: "load", weight: "light", heroEffect: false, deps: { motion: "^14.14.0" }, files: ["component.tsx", "parts/row.tsx"],
  source: { repo: "https://github.com/example/prims", commit: "b".repeat(40), path: "text.tsx" },
  licence: "MIT", goodFor: "Headlines.", changes: [],
};
const orig = {
  id: "ORIG-01-001", n: 300, name: "Original thing", kit: "ORIG-01", category: "menu", slots: ["menu"],
  trigger: "hover", weight: "light", heroEffect: false, deps: {}, files: ["component.tsx"],
  source: { kind: "original", inspiredBy: ["WAI-ARIA tabs pattern"] }, licence: "MIT", goodFor: "Menus.", changes: [],
};

function fakeRepo(overrides = {}) {
  const base = `apps/web/library/items`;
  return {
    "catalog/library-manifest.json": JSON.stringify({ count: 3, items: [marqueeJson, textJson, orig].map(({ n, id, name, kit, category }) => ({ n, id, name, kit, category })) }),
    [`${base}/ui-11-018/item.json`]: JSON.stringify(marqueeJson),
    [`${base}/ui-11-018/component.tsx`]: 'import { cn } from "@/lib/utils";\nexport default function M() { return cn("a"); }\n',
    [`${base}/ui-11-018/marquee.css`]: ".m{}\n",
    [`${base}/ui-01-001/item.json`]: JSON.stringify(textJson),
    [`${base}/ui-01-001/component.tsx`]: "export const T = 1;\n",
    [`${base}/ui-01-001/parts/row.tsx`]: "export const R = 1;\n",
    [`${base}/orig-01-001/item.json`]: JSON.stringify(orig),
    [`${base}/orig-01-001/component.tsx`]: "export default 1;\n",
    "catalog/licences/UI-11.md": "MIT License\n\nCopyright (c) Magic\n",
    "catalog/licences/UI-01.md": "MIT License\n\nCopyright (c) Prims\n",
    "catalog/licences/ORIG-01.md": "MIT License\n\nCopyright (c) 2026 Morphe\n",
    "apps/web/lib/utils.ts": "export function cn() {}\n",
    "apps/web/package.json": JSON.stringify({ dependencies: { clsx: "^2.1.1", "tailwind-merge": "^3.7.1", motion: "^14.14.0" } }),
    ...overrides,
  };
}

function setup(files = fakeRepo()) {
  const requests = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "morphe-ui-test-"));
  const out = [];
  const err = [];
  const fetch = async (url) => {
    requests.push(url);
    const prefix = `https://raw.githubusercontent.com/Murat4760/morphe/`;
    assert.ok(url.startsWith(prefix), `unexpected host in ${url}`);
    const rest = url.slice(prefix.length);
    const repoPath = rest.slice(rest.indexOf("/") + 1);
    if (files[repoPath] === undefined) return { ok: false, status: 404, text: async () => "404: Not Found" };
    if (files[repoPath] instanceof Error) throw files[repoPath];
    const body = Buffer.from(files[repoPath]);
    return { ok: true, status: 200, text: async () => body.toString("utf8"), arrayBuffer: async () => Uint8Array.from(body).buffer };
  };
  const call = (argv, extra = {}) => run(argv, { fetch, cwd: dir, out: (t) => out.push(t), err: (t) => err.push(t), ...extra });
  return { dir, out, err, call, requests, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

const read = (...p) => fs.readFileSync(path.join(...p), "utf8");

test("parseArgs reads flags and rejects unknown ones", () => {
  assert.deepEqual(parseArgs(["add", "UI-01-001", "--dir", "x", "--force"]).flags.dir, "x");
  assert.equal(parseArgs(["--dir=abc"]).flags.dir, "abc");
  assert.throws(() => parseArgs(["--nope"]), /Unknown option --nope/);
  assert.throws(() => parseArgs(["--dir"]), /needs a value/);
});

test("parseSelection reads IDs, a master code, and cart text", () => {
  assert.deepEqual(parseSelection("ui-01-001 UI-11-018").ids, ["UI-01-001", "UI-11-018"]);
  const code = encode([12, 101]);
  assert.deepEqual(parseSelection(code).numbers, [12, 101]);
  const cart = `Morphe master ID: ${code}\nUI-01-001 Text effect (text)\nUI-11-018 Marquee (reviews)\nUse the morphe skill to place these.`;
  const parsed = parseSelection(cart);
  assert.deepEqual(parsed.numbers, [12, 101]);
  assert.deepEqual(parsed.ids, ["UI-01-001", "UI-11-018"]);
});

test("help, version and no arguments", async () => {
  const t = setup();
  assert.equal(await t.call(["--help"]), 0);
  assert.match(t.out.join("\n"), /morphe-ui\.tgz add/);
  assert.equal(await t.call(["--version"]), 0);
  assert.match(t.out.at(-1), /^\d+\.\d+\.\d+$/);
  assert.equal(await t.call([]), 0);
  assert.equal(await t.call(["bogus"]), 1);
  assert.match(t.err.join("\n"), /Unknown command "bogus"/);
  assert.equal(t.requests.length, 0);
  t.cleanup();
});

test("list filters by every search word and shows a count", async () => {
  const t = setup();
  assert.equal(await t.call(["list"]), 0);
  assert.match(t.out.join("\n"), /3 components/);
  t.out.length = 0;
  assert.equal(await t.call(["list", "market", "proof"]), 0);
  assert.match(t.out.join("\n"), /No components match/);
  t.out.length = 0;
  assert.equal(await t.call(["list", "MARQUEE"]), 0);
  assert.match(t.out[0], /UI-11-018 +101 +proof +Marquee/);
  t.out.length = 0;
  assert.equal(await t.call(["list", "text", "--json"]), 0);
  assert.equal(JSON.parse(t.out[0]).length, 1);
  t.cleanup();
});

test("requests use the pinned ref, or --ref when given", async () => {
  const t = setup();
  await t.call(["list"]);
  assert.ok(t.requests[0].includes(`/${DEFAULT_REF}/`));
  await t.call(["list", "--ref", "v9"]);
  assert.ok(t.requests[1].includes("/v9/"));
  assert.equal(await t.call(["list", "--ref", "bad ref;"]), 1);
  t.cleanup();
});

test("info shows details and reports unknown or malformed IDs", async () => {
  const t = setup();
  assert.equal(await t.call(["info", "ui-11-018"]), 0);
  const text = t.out.join("\n");
  assert.match(text, /UI-11-018 Marquee/);
  assert.match(text, /files: +component\.tsx, marquee\.css/);
  assert.match(text, /Add use client/);
  assert.equal(await t.call(["info", "UI-99-999"]), 1);
  assert.match(t.err.join("\n"), /No component UI-99-999/);
  assert.equal(await t.call(["info", "nonsense"]), 1);
  assert.equal(await t.call(["info"]), 1);
  t.cleanup();
});

test("add copies files, utils, metadata and the third-party note, and reports packages", async () => {
  const t = setup();
  assert.equal(await t.call(["add", "UI-11-018", "UI-01-001", "--dir", "out"]), 0);
  const out = path.join(t.dir, "out");
  assert.equal(read(out, "UI-01-001", "parts", "row.tsx"), "export const R = 1;\n");
  assert.ok(fs.existsSync(path.join(out, "UI-11-018", "marquee.css")));
  assert.equal(read(out, "lib", "utils.ts"), "export function cn() {}\n");
  const meta = JSON.parse(read(out, "morphe.json"));
  assert.deepEqual(meta.items.map((i) => i.id), ["UI-01-001", "UI-11-018"]);
  assert.deepEqual(meta.deps, { motion: "^14.14.0", clsx: "^2.1.1", "tailwind-merge": "^3.7.1" });
  const notice = read(out, "THIRD-PARTY.md");
  assert.match(notice, /## UI-11-018 Marquee/);
  assert.match(notice, /Source: https:\/\/github.com\/example\/magic commit a{40}/);
  assert.match(notice, /- Add use client\./);
  assert.match(notice, /### UI-01\n\nMIT License\n\nCopyright \(c\) Prims/);
  assert.match(t.out.join("\n"), /npm install motion@"\^14.14.0" clsx@"\^2.1.1" tailwind-merge@"\^3.7.1"/);
  assert.deepEqual(fs.readdirSync(out).sort(), ["THIRD-PARTY.md", "UI-01-001", "UI-11-018", "lib", "morphe.json"]);
  t.cleanup();
});

test("add copies binary files byte for byte", async () => {
  const bytes = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x00, 0xff, 0xfe, 0x80]);
  const base = "apps/web/library/items/orig-01-001";
  const t = setup(fakeRepo({
    [`${base}/item.json`]: JSON.stringify({ ...orig, files: ["component.tsx", "clip.webm"] }),
    [`${base}/clip.webm`]: bytes,
  }));
  assert.equal(await t.call(["add", "ORIG-01-001"]), 0);
  assert.deepEqual(fs.readFileSync(path.join(t.dir, "morphe", "ORIG-01-001", "clip.webm")), bytes);
  t.cleanup();
});

test("add handles originals and says when nothing needs installing", async () => {
  const t = setup();
  assert.equal(await t.call(["add", "ORIG-01-001"]), 0);
  assert.match(read(t.dir, "morphe", "THIRD-PARTY.md"), /Morphe original, inspired by WAI-ARIA tabs pattern/);
  assert.match(t.out.join("\n"), /No extra npm packages needed/);
  t.cleanup();
});

test("add never overwrites without --force", async () => {
  const t = setup();
  await t.call(["add", "UI-01-001"]);
  const file = path.join(t.dir, "morphe", "UI-01-001", "component.tsx");
  fs.writeFileSync(file, "// my edit\n");
  assert.equal(await t.call(["add", "UI-01-001", "UI-11-018"]), 1);
  assert.match(t.err.join("\n"), /use --force/);
  assert.equal(fs.readFileSync(file, "utf8"), "// my edit\n");
  assert.ok(!fs.existsSync(path.join(t.dir, "morphe", "UI-11-018")), "nothing may be written when there is a conflict");
  assert.equal(await t.call(["add", "UI-01-001", "--force"]), 0);
  assert.equal(fs.readFileSync(file, "utf8"), "export const T = 1;\n");
  t.cleanup();
});

test("a second add keeps earlier items in morphe.json and THIRD-PARTY.md, and keeps an existing utils.ts", async () => {
  const t = setup();
  await t.call(["add", "UI-01-001"]);
  const utils = path.join(t.dir, "morphe", "lib", "utils.ts");
  fs.mkdirSync(path.dirname(utils), { recursive: true });
  fs.writeFileSync(utils, "// mine\n");
  await t.call(["add", "UI-11-018"]);
  const meta = JSON.parse(read(t.dir, "morphe", "morphe.json"));
  assert.deepEqual(meta.items.map((i) => i.id), ["UI-01-001", "UI-11-018"]);
  assert.match(read(t.dir, "morphe", "THIRD-PARTY.md"), /## UI-01-001 Text effect/);
  assert.equal(fs.readFileSync(utils, "utf8"), "// mine\n");
  assert.match(t.out.join("\n"), /lib\/utils.ts already exists/);
  t.cleanup();
});

test("add accepts a master code and the whole cart text", async () => {
  const t = setup();
  const code = encode([12, 101]);
  assert.equal(await t.call(["add", code, "--dir", "a"]), 0);
  assert.deepEqual(fs.readdirSync(path.join(t.dir, "a")).filter((n) => n.startsWith("UI-")).sort(), ["UI-01-001", "UI-11-018"]);
  const cart = `Morphe master ID: ${code}\nUI-01-001 Text effect (text)\nUI-11-018 Marquee (reviews)\nUse the morphe skill to place these.`;
  assert.equal(await t.call(["add", cart, "--dir", "b"]), 0);
  assert.ok(fs.existsSync(path.join(t.dir, "b", "UI-11-018")));
  t.cleanup();
});

test("add refuses a master code that disagrees with the list, or names unknown numbers, or is mistyped", async () => {
  const t = setup();
  const code = encode([12, 101]);
  assert.equal(await t.call(["add", `Morphe master ID: ${code}\nUI-01-001 Text effect (text)`]), 1);
  assert.match(t.err.join("\n"), /disagree.*Only in the code: UI-11-018/s);
  assert.equal(await t.call(["add", encode([999])]), 1);
  assert.match(t.err.join("\n"), /item number 999/);
  assert.equal(await t.call(["add", "MO-0400G040000000000000045B"]), 1);
  assert.match(t.err.join("\n"), /checksum|canonical|truncated/i);
  assert.ok(!fs.existsSync(path.join(t.dir, "morphe")));
  t.cleanup();
});

test("add reports unknown items and writes nothing when a file download fails", async () => {
  const t = setup();
  assert.equal(await t.call(["add", "UI-99-999"]), 1);
  assert.match(t.err.join("\n"), /No component UI-99-999/);
  const broken = setup(fakeRepo({ "apps/web/library/items/ui-11-018/marquee.css": undefined }));
  assert.equal(await broken.call(["add", "UI-11-018"]), 1);
  assert.match(broken.err.join("\n"), /Not found in Murat4760\/morphe/);
  assert.ok(!fs.existsSync(path.join(broken.dir, "morphe")));
  t.cleanup();
  broken.cleanup();
});

test("unsafe file names in item.json are rejected", async () => {
  const evil = { ...textJson, files: ["../../evil.tsx"] };
  const t = setup(fakeRepo({ "apps/web/library/items/ui-01-001/item.json": JSON.stringify(evil) }));
  assert.equal(await t.call(["add", "UI-01-001"]), 1);
  assert.match(t.err.join("\n"), /leaves the item folder/);
  t.cleanup();
});

test("network failures and server errors give plain messages", async () => {
  const t = setup(fakeRepo({ "catalog/library-manifest.json": new Error("getaddrinfo ENOTFOUND") }));
  assert.equal(await t.call(["list"]), 1);
  assert.match(t.err.join("\n"), /Could not reach GitHub/);
  const u = setup();
  const failing = async () => ({ ok: false, status: 503, text: async () => "" });
  assert.equal(await u.call(["list"], { fetch: failing }), 1);
  assert.match(u.err.join("\n"), /GitHub answered 503/);
  t.cleanup();
  u.cleanup();
});

test("the bundled master-code module matches the one in apps/web when run inside the repository", () => {
  const original = path.join(here, "..", "..", "..", "apps", "web", "lib", "master-code.mjs");
  if (!fs.existsSync(original)) return;
  assert.equal(fs.readFileSync(path.join(here, "..", "src", "master-code.mjs"), "utf8"), fs.readFileSync(original, "utf8"));
});
