import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { encode } from "../lib/master-code.mjs";
import { loadAndValidate } from "../scripts/library.mjs";
import { copyItems, loadItems } from "../../../tools/morphe.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(testDir, "..");
const repoRoot = path.resolve(webRoot, "..", "..");
const resolverPath = path.join(repoRoot, "tools", "morphe.mjs");
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "catalog", "library-manifest.json"), "utf8"));
const kits = JSON.parse(fs.readFileSync(path.join(repoRoot, "catalog", "kits.json"), "utf8"));
const scratchRoot = path.join(webRoot, ".scratch", "backend-tests");
fs.mkdirSync(scratchRoot, { recursive: true });

function tempDir(t, prefix) {
  const dir = fs.mkdtempSync(path.join(scratchRoot, `${prefix}-`));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function manifestEntry(id) {
  const entry = manifest.items.find((item) => item.id === id);
  if (!entry) throw new Error(`No manifest entry for ${id}`);
  return entry;
}

function fixtureItem(id, overrides = {}) {
  const entry = manifestEntry(id);
  const kit = kits.kits.find((candidate) => candidate.id === entry.kit);
  if (!kit) throw new Error(`No kit for ${id}`);
  return {
    id: entry.id,
    n: entry.n,
    name: entry.name,
    kit: entry.kit,
    category: entry.category,
    slots: ["text"],
    trigger: "load",
    weight: "light",
    heroEffect: false,
    deps: {},
    files: ["component.tsx"],
    source: {
      repo: kit.repo,
      commit: "abcdef0123456789abcdef0123456789abcdef01",
      path: "src/Fixture.tsx",
    },
    licence: kit.license.label,
    goodFor: "A fixture component.",
    changes: [],
    ...overrides,
  };
}

function writeFixture(root, id, options = {}) {
  const item = fixtureItem(id, options.item ?? {});
  const folder = path.join(root, id.toLowerCase());
  fs.mkdirSync(folder, { recursive: true });
  const component = options.component ?? "export default function Fixture() { return null; }\n";
  const demo = options.demo ?? "export default function Demo() { return null; }\n";
  fs.writeFileSync(path.join(folder, "component.tsx"), component);
  if (options.demo !== null) fs.writeFileSync(path.join(folder, "demo.tsx"), demo);
  for (const [relative, contents] of Object.entries(options.extraFiles ?? {})) {
    const target = path.join(folder, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents);
  }
  fs.writeFileSync(path.join(folder, "item.json"), `${JSON.stringify(item, null, 2)}\n`);
  return { folder, item };
}

async function errorsFor(root, id, options = {}) {
  const result = await loadAndValidate([id], { itemsRoot: root, ...options });
  return result.errors;
}

function runResolver(args) {
  return spawnSync(process.execPath, [resolverPath, "resolve", ...args], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

function cartText(ids = ["UI-01-001", "UI-11-005", "UI-11-018"]) {
  const numbers = { "UI-01-001": 12, "UI-11-005": 32, "UI-11-018": 101 };
  const names = { "UI-01-001": "Text effect", "UI-11-005": "Flickering grid", "UI-11-018": "Marquee" };
  const slots = { "UI-01-001": "text", "UI-11-005": "background", "UI-11-018": "reviews" };
  return [
    `Morphe master ID: ${encode(ids.map((id) => numbers[id]))}`,
    ...ids.map((id) => `${id} ${names[id]} (${slots[id]})`),
    "Use the morphe skill to place these.",
  ].join("\n");
}

test("validator ignores comments and prose, and resolves .js imports to TypeScript helpers", async (t) => {
  const root = tempDir(t, "imports-clean");
  writeFixture(root, "UI-03-006", {
    component: `// import Image from "next/image" kept from the upstream notes
import { gap } from "./helper.js";
export default function Fixture() { return gap; }
`,
    demo: `// each quote comes from 'the guest book'
export default function Demo() { return "We import 'San Marzano' tomatoes weekly."; }
`,
    item: { files: ["component.tsx", "helper.ts"] },
    extraFiles: { "helper.ts": "export const gap = 1;\n" },
  });
  assert.deepEqual(await errorsFor(root, "UI-03-006"), []);
});

test("validator rejects a wrong licence, wrong repo, and abbreviated commit", async (t) => {
  const root = tempDir(t, "source-truth");
  for (const [name, sourceOrLicence, pattern] of [
    ["licence", { licence: "Apache-2.0" }, /licence/i],
    ["repo", { source: { repo: "https://github.com/someone-else/fork", commit: "abcdef0123456789abcdef0123456789abcdef01", path: "src/Fixture.tsx" } }, /repo/i],
    ["commit", { source: { repo: "https://github.com/ibelick/motion-primitives", commit: "main", path: "src/Fixture.tsx" } }, /commit/i],
  ]) {
    fs.rmSync(path.join(root, "ui-01-002"), { recursive: true, force: true });
    writeFixture(root, "UI-01-002", { item: sourceOrLicence });
    const errors = await errorsFor(root, "UI-01-002");
    assert.ok(errors.some((error) => pattern.test(error)), `${name}: expected a validation error, got ${errors.join(" | ") || "none"}`);
  }
});

test("validator rejects dependency ranges that are invalid or differ from package.json", async (t) => {
  const root = tempDir(t, "dependency-ranges");
  writeFixture(root, "UI-03-007", { item: { deps: { motion: "^11.0.0" } } });
  assert.ok((await errorsFor(root, "UI-03-007")).some((error) => /motion.*package\.json|differs/i.test(error)));

  fs.rmSync(path.join(root, "ui-03-007"), { recursive: true, force: true });
  writeFixture(root, "UI-03-007", { item: { deps: { motion: "whatever, not a range" } } });
  assert.ok((await errorsFor(root, "UI-03-007")).some((error) => /motion.*range/i.test(error)));
});

test("validator rejects unknown item keys and a missing demo.tsx", async (t) => {
  const root = tempDir(t, "contract-shape");
  writeFixture(root, "UI-03-008", { item: { upstream: "Stay picker" } });
  assert.ok((await errorsFor(root, "UI-03-008")).some((error) => /unknown key.*upstream|upstream.*unknown/i.test(error)));

  fs.rmSync(path.join(root, "ui-03-008"), { recursive: true, force: true });
  writeFixture(root, "UI-03-008", { demo: null });
  assert.ok((await errorsFor(root, "UI-03-008")).some((error) => /demo\.tsx.*missing|missing.*demo\.tsx/i.test(error)));
});

test("validator requires listed CSS to be reachable from component.tsx", async (t) => {
  const root = tempDir(t, "css-reachability");
  writeFixture(root, "UI-03-009", {
    item: { files: ["component.tsx", "helper.css"] },
    extraFiles: { "helper.css": "@keyframes move { to { transform: none; } }\n" },
  });
  assert.ok((await errorsFor(root, "UI-03-009")).some((error) => /helper\.css.*reachable|not reachable/i.test(error)));

  fs.rmSync(path.join(root, "ui-03-009"), { recursive: true, force: true });
  writeFixture(root, "UI-03-009", {
    component: "import \"./helper.css\";\nexport default function Fixture() { return null; }\n",
    item: { files: ["component.tsx", "helper.css"] },
    extraFiles: { "helper.css": "@keyframes move { to { transform: none; } }\n" },
  });
  assert.deepEqual(await errorsFor(root, "UI-03-009"), []);

  fs.rmSync(path.join(root, "ui-03-009"), { recursive: true, force: true });
  writeFixture(root, "UI-03-009", {
    component: "import \"./helper.css\";\nexport default function Fixture() { return null; }\n",
    item: { files: ["component.tsx", "helper.css"] },
    extraFiles: { "helper.css": ".move { animation: move 1s linear infinite; }\n" },
  });
  assert.ok((await errorsFor(root, "UI-03-009")).some((error) => /animation shorthand|longhands/i.test(error)));
});

test("validator ignores operating-system clutter in item folders", async (t) => {
  const root = tempDir(t, "os-clutter");
  writeFixture(root, "UI-10-005", {
    extraFiles: { "Thumbs.db": "", ".DS_Store": "", "desktop.ini": "" },
  });
  assert.deepEqual(await errorsFor(root, "UI-10-005"), []);
});

test("validator rejects non-static imports and CSS escaping the item folder", async (t) => {
  const root = tempDir(t, "import-escapes");
  writeFixture(root, "UI-11-019", {
    component: `const name = "helper";
void import(\`./\${name}\`);
export default function Fixture() { return null; }
`,
  });
  assert.ok((await errorsFor(root, "UI-11-019")).some((error) => /non-static|dynamic import/i.test(error)));

  fs.rmSync(path.join(root, "ui-11-019"), { recursive: true, force: true });
  writeFixture(root, "UI-11-019", {
    component: "import \"./helper.css\";\nexport default function Fixture() { return null; }\n",
    item: { files: ["component.tsx", "helper.css"] },
    extraFiles: { "helper.css": "@import \"../../../app/globals.css\";\n" },
  });
  assert.ok((await errorsFor(root, "UI-11-019")).some((error) => /helper\.css|globals\.css|outside/i.test(error)));
});

test("malformed item.json values produce readable validation errors", async (t) => {
  const root = tempDir(t, "bad-json-shape");
  writeFixture(root, "UI-11-020");
  fs.writeFileSync(path.join(root, "ui-11-020", "item.json"), "null\n");
  let errors = await errorsFor(root, "UI-11-020");
  assert.ok(errors.some((error) => /object/i.test(error)), errors.join(" | "));
  assert.ok(!errors.some((error) => /undefined/.test(error)), errors.join(" | "));

  writeFixture(root, "UI-11-020");
  const item = fixtureItem("UI-11-020", { id: 5 });
  fs.writeFileSync(path.join(root, "ui-11-020", "item.json"), `${JSON.stringify(item)}\n`);
  errors = await errorsFor(root, "UI-11-020");
  assert.ok(errors.some((error) => /id.*string/i.test(error)), errors.join(" | "));
});

test("build validation can skip an unfinished folder with a warning", async (t) => {
  const root = tempDir(t, "unfinished");
  writeFixture(root, "UI-11-021");
  fs.mkdirSync(path.join(root, "ui-01-002"), { recursive: true });
  const result = await loadAndValidate([], { itemsRoot: root, skipIncomplete: true });
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings?.some((warning) => /ui-01-002/.test(warning)), "expected a skip warning");
});

test("validator accepts booking, status, info and 3d items from the manifest", async (t) => {
  const root = tempDir(t, "added-categories");
  for (const id of ["UI-13-001", "UI-03-012", "UI-07-003", "UI-06-002"]) writeFixture(root, id);
  const result = await loadAndValidate([], { itemsRoot: root });
  assert.deepEqual(result.errors, []);
});

test("validator accepts an original item that names its ideas and records no upstream", async (t) => {
  const root = tempDir(t, "original-source");
  const original = { kind: "original", inspiredBy: ["WAI-ARIA tabs pattern"] };
  writeFixture(root, "ORIG-01-001", { item: { source: original } });
  assert.deepEqual(await errorsFor(root, "ORIG-01-001"), []);

  for (const [name, source, pattern] of [
    ["no ideas", { kind: "original", inspiredBy: [] }, /inspiredBy/],
    ["blank idea", { kind: "original", inspiredBy: [" "] }, /inspiredBy/],
    ["upstream fields", { ...original, commit: "abcdef0123456789abcdef0123456789abcdef01", path: "src/Fixture.tsx" }, /no commit, path/],
    ["upstream shape", { repo: "https://github.com/someone/kit", commit: "abcdef0123456789abcdef0123456789abcdef01", path: "src/Fixture.tsx" }, /needs source kind original/],
  ]) {
    fs.rmSync(path.join(root, "orig-01-001"), { recursive: true, force: true });
    writeFixture(root, "ORIG-01-001", { item: { source } });
    const errors = await errorsFor(root, "ORIG-01-001");
    assert.ok(errors.some((error) => pattern.test(error)), `${name}: ${errors.join(" | ") || "no error"}`);
  }

  writeFixture(root, "UI-03-006", { item: { source: original } });
  assert.ok((await errorsFor(root, "UI-03-006")).some((error) => /needs an original kit/.test(error)));
});

test("original rows name their ideas, record no upstream and stay within 20% of the library", () => {
  const originals = manifest.items.filter((entry) => entry.kit === "ORIG-01");
  assert.ok(originals.length <= 75 && originals.length <= manifest.count * 0.2, `${originals.length} of ${manifest.count}`);
  for (const entry of originals) {
    assert.equal(entry.upstream, "", entry.id);
    assert.ok(Array.isArray(entry.inspiredBy) && entry.inspiredBy.length && entry.inspiredBy.every((idea) => typeof idea === "string" && idea.trim()), entry.id);
    assert.ok(typeof entry.note === "string" && entry.note.trim(), entry.id);
  }
});

test("validator rejects a category outside the contract", async (t) => {
  const root = tempDir(t, "bad-category");
  writeFixture(root, "UI-13-001", { item: { category: "form" } });
  const errors = await errorsFor(root, "UI-13-001");
  assert.ok(errors.some((error) => /category.*contract value/i.test(error)), errors.join(" | "));
});

test("resolver accepts master code forms and one-line or unquoted cart pastes", () => {
  const cart = cartText();
  const code = encode([12, 32, 101]);
  const inputs = [
    [code.toLowerCase()],
    [code.replace("MO-", "MO")],
    [code.replace("MO-", "MO ")],
    [cart.replace(/\n/g, " ")],
    cart.split(/\s+/),
  ];
  for (const args of inputs) {
    const result = runResolver(args);
    assert.equal(result.status, 0, `${args.join(" ")}: ${result.stderr}`);
    for (const id of ["UI-01-001", "UI-11-005", "UI-11-018"]) assert.ok(result.stdout.includes(id), `${id} missing for ${args.join(" ")}`);
  }
});

test("resolver rejects the retired RK prefix", () => {
  const retired = `RK-${encode([12, 32, 101]).slice(3)}`;
  const rejected = runResolver([retired]);
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /start with MO|no library item ids or master code/i);

});

test("resolver rejects a master code that disagrees with the listed IDs", () => {
  const withoutAurora = cartText().split("\n").filter((line) => !line.startsWith("UI-11-005 ")).join("\n");
  const result = runResolver([withoutAurora]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /disagree|differ/i);
  assert.match(result.stderr, /UI-11-005/);

  const oneItemCode = `Morphe master ID: ${encode([12])}\n${cartText().split("\n").slice(1).join("\n")}`;
  const wrongSet = runResolver([oneItemCode]);
  assert.notEqual(wrongSet.status, 0);
  assert.match(wrongSet.stderr, /Only in the list:.*UI-11-005/s);
});

test("resolver rejects unknown flags and a missing --out value", () => {
  for (const args of [
    ["UI-01-001", "--out"],
    ["UI-01-001", "--dry-run"],
  ]) {
    const result = runResolver(args);
    assert.notEqual(result.status, 0, args.join(" "));
    assert.match(result.stderr, /unknown flag|--out requires/i);
  }
});

test("resolver writes utils, dependency metadata, and complete licence notices", (t) => {
  const tmp = tempDir(t, "resolve-notices");
  const out = path.join(tmp, "out");
  const result = runResolver(["UI-11-018", "--out", out]);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(path.join(out, "lib", "utils.ts")), "lib/utils.ts was not written");
  const metadata = JSON.parse(fs.readFileSync(path.join(out, "morphe.json"), "utf8"));
  assert.equal(metadata.deps.clsx, "^2.1.1");
  assert.equal(metadata.deps["tailwind-merge"], "^3.7.1");
  const notices = fs.readFileSync(path.join(out, "THIRD-PARTY.md"), "utf8");
  assert.match(notices, /Path: apps\/www\/registry\/magicui\/marquee\.tsx/);
  assert.match(notices, /Changed: yes/);
  assert.match(notices, /permission is hereby granted/i);
});

test("a second resolve merges existing items instead of dropping notices and deps", (t) => {
  const tmp = tempDir(t, "resolve-merge");
  const out = path.join(tmp, "out");
  assert.equal(runResolver(["UI-01-001", "UI-11-018", "--out", out]).status, 0);
  const second = runResolver(["UI-11-005", "--out", out]);
  assert.equal(second.status, 0, second.stderr);
  for (const id of ["UI-01-001", "UI-11-005", "UI-11-018"]) assert.ok(fs.existsSync(path.join(out, id)), `${id} missing`);
  const metadata = JSON.parse(fs.readFileSync(path.join(out, "morphe.json"), "utf8"));
  assert.equal(metadata.items.length, 3);
  assert.equal(metadata.deps.motion, "^14.14.0");
  assert.equal(metadata.deps.clsx, "^2.1.1");
  assert.equal(metadata.deps["tailwind-merge"], "^3.7.1");
  const notices = fs.readFileSync(path.join(out, "THIRD-PARTY.md"), "utf8");
  for (const id of ["UI-01-001", "UI-11-005", "UI-11-018"]) assert.ok(notices.includes(`## ${id}`), `${id} notice missing`);
});

test("resolver rejects conflicting dependency ranges and unsafe output paths", async (t) => {
  const root = tempDir(t, "resolver-fixture-items");
  writeFixture(root, "UI-01-001", { item: { deps: { motion: "^14.14.0" } } });
  writeFixture(root, "UI-01-002", { item: { deps: { motion: "^11.0.0" } } });
  const items = await loadItems(root);
  const out = path.join(tempDir(t, "resolver-out"), "out");
  await assert.rejects(() => copyItems(items, out, false, { itemsRoot: root }), /motion.*disagree|conflict/i);

  const unsafeRoot = tempDir(t, "resolver-unsafe-items");
  writeFixture(unsafeRoot, "UI-03-006", { item: { files: ["component.tsx", "../outside.tsx"] } });
  const unsafe = await loadItems(unsafeRoot);
  await assert.rejects(() => copyItems(unsafe, path.join(tempDir(t, "unsafe-out"), "out"), false, { itemsRoot: unsafeRoot }), /leaves the item folder|\.\./i);

  const evilRoot = tempDir(t, "resolver-evil-items");
  fs.mkdirSync(path.join(evilRoot, "evil"), { recursive: true });
  fs.writeFileSync(path.join(evilRoot, "evil", "component.tsx"), "export default function Evil() { return null; }\n");
  const evilItem = { ...fixtureItem("UI-03-007"), id: "..", n: 500, files: ["component.tsx"] };
  fs.writeFileSync(path.join(evilRoot, "evil", "item.json"), `${JSON.stringify(evilItem)}\n`);
  const evil = await loadItems(evilRoot);
  await assert.rejects(() => copyItems(evil, path.join(tempDir(t, "evil-out"), "out"), false, { itemsRoot: evilRoot }), /not a library id/i);
});

test("resolver credits an original item to Morphe and adds the ORIG-01 licence", async (t) => {
  const root = tempDir(t, "resolver-original");
  writeFixture(root, "ORIG-01-001", { item: { source: { kind: "original", inspiredBy: ["WAI-ARIA tabs pattern", "daily rotating set menu"] } } });
  const out = path.join(tempDir(t, "resolver-original-out"), "out");
  await copyItems(await loadItems(root), out, false, { itemsRoot: root });
  const notices = fs.readFileSync(path.join(out, "THIRD-PARTY.md"), "utf8");
  assert.match(notices, /Source: Morphe original, inspired by WAI-ARIA tabs pattern; daily rotating set menu/);
  assert.doesNotMatch(notices, /undefined|Path:/);
  assert.match(notices, /Copyright \(c\) 2026 Morphe/);
});

test("resolver item loading skips unrelated unfinished folders", async (t) => {
  const root = tempDir(t, "resolver-unfinished");
  writeFixture(root, "UI-11-022");
  fs.mkdirSync(path.join(root, "ui-01-002"), { recursive: true });
  const items = await loadItems(root);
  assert.equal(items.length, 1);
  assert.equal(items[0].id, "UI-11-022");
});

test("every kit with built items ships its licence text in catalog/licences", () => {
  const builtKits = new Set(manifest.items.map((item) => item.kit));
  const allowed = [/^MIT\b/, /^ISC\b/, /^Apache-2\.0\b/, /^CC0/];
  for (const kitId of builtKits) {
    const kit = kits.kits.find((candidate) => candidate.id === kitId);
    assert.ok(kit, `${kitId} is missing from kits.json`);
    assert.ok(kit.license.spdx && allowed.some((pattern) => pattern.test(kit.license.spdx)), `${kitId} licence ${kit.license.spdx} is not an open licence`);
    const file = path.join(repoRoot, "catalog", "licences", `${kitId}.md`);
    assert.ok(fs.existsSync(file), `${file} is missing`);
    const text = fs.readFileSync(file, "utf8");
    assert.match(text, /Permission is hereby granted|Apache License|Permission to use, copy, modify/i, `${kitId} licence text looks wrong`);
    assert.doesNotMatch(text, /Commons Clause/i, `${kitId} licence carries a Commons Clause`);
  }
  const licence = (kitId) => fs.readFileSync(path.join(repoRoot, "catalog", "licences", `${kitId}.md`), "utf8");
  assert.equal(
    licence("ORIG-01"),
    licence("UI-11").replace("Copyright (c) Magic UI", "Copyright (c) 2026 Morphe"),
    "ORIG-01 must be the MIT text with Morphe as the copyright holder",
  );
});
