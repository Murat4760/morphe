import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "../apps/web/lib/master-code.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const itemsRoot = path.join(repoRoot, "apps", "web", "library", "items");
const licencesRoot = path.join(repoRoot, "catalog", "licences");
const utilsPath = path.join(repoRoot, "apps", "web", "lib", "utils.ts");
const packagePath = path.join(repoRoot, "apps", "web", "package.json");
const idPattern = /^[A-Z]{2,5}-\d{2}-\d{3}$/;

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

export async function loadItems(root = itemsRoot) {
  const folders = await fs.readdir(root, { withFileTypes: true }).catch(() => []);
  const items = [];
  for (const folder of folders.filter((entry) => entry.isDirectory())) {
    try {
      const item = await readJson(path.join(root, folder.name, "item.json"));
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      item.folder = folder.name;
      items.push(item);
    } catch {
    }
  }
  return items;
}

export function parseSelection(input) {
  const listedIds = [...new Set([...input.matchAll(/\b[A-Z]{2,5}-\d{2}-\d{3}\b/gi)].map((match) => match[0].toUpperCase()))];
  const start = /\bMO[\s-]*0/i.exec(input);
  if (!start) return { kind: "ids", ids: listedIds, listedIds, numbers: [] };

  const rest = input.slice(start.index);
  const lineEnd = rest.search(/[\r\n]/);
  const firstId = rest.slice(2).search(/\b[A-Z]{2,5}-\d{2}-\d{3}\b/i);
  const ends = [lineEnd, firstId === -1 ? -1 : firstId + 2].filter((index) => index >= 0);
  const end = ends.length ? Math.min(...ends) : rest.length;
  const code = rest.slice(0, end).trim();
  const numbers = decode(code);
  return { kind: "master", ids: listedIds, listedIds, numbers, code };
}

export function parseArgs(argv) {
  const positional = [];
  const flags = { json: false, force: false, out: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") flags.json = true;
    else if (arg === "--force") flags.force = true;
    else if (arg === "--out") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error("--out requires a directory value.");
      flags.out = value;
      index += 1;
    } else if (arg.startsWith("--out=")) {
      flags.out = arg.slice(6);
      if (!flags.out) throw new Error("--out requires a directory value.");
    } else if (arg.startsWith("--")) {
      throw new Error(`Unknown flag ${arg}.`);
    } else positional.push(arg);
  }
  return { positional, flags };
}

function printText(items) {
  for (const item of items) {
    console.log(`${item.id} ${item.name}`);
    console.log(`  slots: ${item.slots.join(", ")}`);
    console.log(`  licence: ${item.licence}`);
    const deps = Object.entries(item.deps ?? {});
    console.log(deps.length ? `  deps: ${deps.map(([name, range]) => `${name}@${range}`).join(", ")}` : "  deps: none");
  }
}

function safeFileName(file) {
  if (typeof file !== "string" || !file || file.includes("\\") || file.includes("\0")) return false;
  if (file.startsWith("/") || /^[a-zA-Z]:/.test(file)) return false;
  const normalized = path.posix.normalize(file);
  return normalized === file && normalized !== ".." && !normalized.startsWith("../") && normalized !== ".";
}

function validateCopyItem(item) {
  if (!idPattern.test(item.id ?? "")) throw new Error(`Item id ${item.id} is not a library id.`);
  if (!Number.isInteger(item.n)) throw new Error(`Item ${item.id} has no valid item number.`);
  if (!Array.isArray(item.files) || !item.files.length) throw new Error(`Item ${item.id} has no files list.`);
  for (const file of item.files) {
    if (!safeFileName(file)) throw new Error(`Item ${item.id} file ${file} leaves the item folder.`);
  }
}

async function fileUsesUtils(file) {
  try {
    return (await fs.readFile(file, "utf8")).includes("@/lib/utils");
  } catch {
    return false;
  }
}

async function itemUsesUtils(item, sourceRoot) {
  for (const file of item.files) {
    if (await fileUsesUtils(path.join(sourceRoot, item.folder, file))) return true;
  }
  return false;
}

function mergeDeps(items) {
  const deps = {};
  const owners = new Map();
  for (const item of items) {
    for (const [name, range] of Object.entries(item.deps ?? {})) {
      if (!owners.has(name)) owners.set(name, new Map());
      const ranges = owners.get(name);
      if (!ranges.has(range)) ranges.set(range, []);
      ranges.get(range).push(item.id);
    }
  }
  for (const [name, ranges] of owners) {
    if (ranges.size > 1) {
      const detail = [...ranges.entries()].map(([range, ids]) => `${range} required by ${ids.join(", ")}`).join("; ");
      throw new Error(`Dependency ranges for ${name} disagree: ${detail}`);
    }
    deps[name] = [...ranges.keys()][0];
  }
  return deps;
}

async function copyTreeFiles(item, sourceRoot, stagingDir) {
  for (const file of item.files) {
    const source = path.join(sourceRoot, item.folder, file);
    if (!(await exists(source))) throw new Error(`Item ${item.id} listed file ${file} is missing in the Morphe repository.`);
  }
  for (const file of item.files) {
    const source = path.join(sourceRoot, item.folder, file);
    const target = path.join(stagingDir, file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.copyFile(source, target);
  }
}

async function writeFileAtomic(target, contents) {
  const temporary = `${target}.tmp-${process.pid}`;
  await fs.writeFile(temporary, contents);
  await fs.rename(temporary, target);
}

function withoutFolder(item) {
  const { folder: _folder, ...rest } = item;
  return rest;
}

async function licenceBlock(kit) {
  const file = path.join(licencesRoot, `${kit}.md`);
  if (!(await exists(file))) throw new Error(`Licence text for ${kit} is missing at catalog/licences/${kit}.md.`);
  return fs.readFile(file, "utf8");
}

async function thirdPartyText(items) {
  const lines = ["# Third-party component notices", ""];
  for (const item of items) {
    lines.push(
      `## ${item.id} ${item.name}`,
      "",
      `Licence: ${item.licence}`,
      ...(item.source.kind === "original"
        ? [`Source: Morphe original, inspired by ${item.source.inspiredBy.join("; ")}`]
        : [`Source: ${item.source.repo} commit ${item.source.commit}`, `Path: ${item.source.path}`]),
      `Changed: ${item.changes?.length ? "yes" : "no"}`,
      "",
    );
    if (item.changes?.length) lines.push(...item.changes.map((change) => `- ${change}`), "");
  }
  const kits = [...new Set(items.map((item) => item.kit))].sort();
  lines.push("## Licence texts", "");
  for (const kit of kits) {
    lines.push(`### ${kit}`, "");
    const text = await licenceBlock(kit);
    lines.push(text.replace(/\s+$/, ""), "");
  }
  return `${lines.join("\n").trim()}\n`;
}

export async function copyItems(items, outDir, force, options = {}) {
  const sourceRoot = options.itemsRoot ?? itemsRoot;
  const targetRoot = path.resolve(process.cwd(), outDir);
  for (const item of items) validateCopyItem(item);

  const metadataPath = path.join(targetRoot, "morphe.json");
  let existingItems = [];
  if (await exists(metadataPath)) {
    try {
      const metadata = await readJson(metadataPath);
      existingItems = Array.isArray(metadata.items) ? metadata.items : [];
    } catch (error) {
      throw new Error(`Existing morphe.json cannot be parsed: ${error instanceof Error ? error.message : error}`);
    }
  }
  const incomingIds = new Set(items.map((item) => item.id));
  const retained = [];
  for (const item of existingItems) {
    if (!idPattern.test(item?.id ?? "") || incomingIds.has(item.id)) continue;
    if (await exists(path.join(targetRoot, item.id))) retained.push(item);
  }

  const usesUtils = [];
  for (const item of items) if (await itemUsesUtils(item, sourceRoot)) usesUtils.push(item.id);
  for (const item of retained) {
    for (const file of item.files ?? []) {
      if (await fileUsesUtils(path.join(targetRoot, item.id, file))) {
        usesUtils.push(item.id);
        break;
      }
    }
  }
  const allItems = [...retained, ...items].sort((a, b) => a.n - b.n);
  const deps = mergeDeps(allItems);
  if (usesUtils.length) {
    const pkg = await readJson(packagePath);
    const installed = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    for (const name of ["clsx", "tailwind-merge"]) {
      if (!installed[name]) throw new Error(`apps/web/package.json does not list ${name}, required by @/lib/utils.`);
      if (deps[name] && deps[name] !== installed[name]) throw new Error(`Dependency ranges for ${name} disagree: ${deps[name]} and ${installed[name]} required by @/lib/utils.`);
      deps[name] = installed[name];
    }
  }

  const conflicts = [];
  for (const item of items) {
    if (await exists(path.join(targetRoot, item.id))) conflicts.push(path.join(targetRoot, item.id));
  }
  if (!force && conflicts.length) {
    throw new Error(`Output would overwrite existing files or folders. Use --force. Conflicts:\n${conflicts.join("\n")}`);
  }

  await fs.mkdir(targetRoot, { recursive: true });
  for (const item of items) {
    const targetDir = path.join(targetRoot, item.id);
    const staging = path.join(targetRoot, `.staging-${item.id}-${process.pid}`);
    await fs.rm(staging, { recursive: true, force: true });
    try {
      await fs.mkdir(staging, { recursive: true });
      await copyTreeFiles(item, sourceRoot, staging);
      if (force) await fs.rm(targetDir, { recursive: true, force: true });
      await fs.rename(staging, targetDir);
    } catch (error) {
      await fs.rm(staging, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
  }

  if (usesUtils.length) {
    const target = path.join(targetRoot, "lib", "utils.ts");
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.copyFile(utilsPath, target);
  }

  const metadata = { items: allItems.map(withoutFolder), deps };
  await writeFileAtomic(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
  await writeFileAtomic(path.join(targetRoot, "THIRD-PARTY.md"), await thirdPartyText(allItems));
  return targetRoot;
}

function difference(a, b) {
  const other = new Set(b);
  return [...a].filter((value) => !other.has(value));
}

export async function main() {
  const [command, ...argv] = process.argv.slice(2);
  if (command !== "resolve") throw new Error("Usage: node tools/morphe.mjs resolve <master code | IDs...> [--out DIR] [--json] [--force]");
  const { positional, flags } = parseArgs(argv);
  const input = positional.join(" ");
  if (!input.trim()) throw new Error("Give a master code, one or more item IDs, or the whole copied cart text.");
  const selection = parseSelection(input);
  if (!selection.ids.length && !selection.numbers?.length) throw new Error("No library item IDs or master code were found in the input.");

  const all = await loadItems();
  const byId = new Map(all.map((item) => [item.id, item]));
  const byNumber = new Map(all.map((item) => [item.n, item]));
  const numbers = selection.numbers ?? [];
  const unknownNumbers = numbers.filter((n) => !byNumber.has(n));
  if (unknownNumbers.length) throw new Error(`Unknown library item${unknownNumbers.length === 1 ? "" : "s"}: ${unknownNumbers.join(", ")}`);
  const unknownIds = selection.listedIds.filter((id) => !byId.has(id));
  if (unknownIds.length) throw new Error(`Unknown library item${unknownIds.length === 1 ? "" : "s"}: ${unknownIds.join(", ")}`);

  let finalIds = selection.listedIds;
  if (numbers.length) {
    const codeIds = numbers.map((n) => byNumber.get(n).id);
    if (selection.listedIds.length) {
      const onlyCode = difference(codeIds, selection.listedIds);
      const onlyList = difference(selection.listedIds, codeIds);
      if (onlyCode.length || onlyList.length) {
        throw new Error(
          `The master code and the listed IDs disagree. Only in the code: ${onlyCode.join(", ") || "none"}. Only in the list: ${onlyList.join(", ") || "none"}.`,
        );
      }
    }
    finalIds = codeIds;
  }
  const items = finalIds.map((id) => byId.get(id));

  if (flags.out) {
    const target = await copyItems(items, flags.out, flags.force);
    if (!flags.json) console.log(`Copied ${items.length} item${items.length === 1 ? "" : "s"} to ${target}`);
  }
  if (flags.json) {
    console.log(JSON.stringify({ items: items.map(withoutFolder) }, null, 2));
  } else {
    printText(items);
  }
}

export function cli() {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}

const modulePath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === modulePath) cli();
