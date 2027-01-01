import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "./master-code.mjs";

// Items are read from this commit of the public repository, so a published
// version of the CLI keeps working even when the repository moves on.
// Override with --ref or MORPHE_REF (a tag, branch or commit).
export const DEFAULT_REF = "9b1e5f1d22c58f4f95bcb1dcc064feb52f759a0f";
export const REPO = "Murat4760/morphe";
const RAW_BASE = "https://raw.githubusercontent.com";
const ID_PATTERN = /^[A-Z]{2,5}-\d{2}-\d{3}$/;
const ID_SEARCH = /\b[A-Z]{2,5}-\d{2}-\d{3}\b/gi;
const REF_PATTERN = /^[A-Za-z0-9._\-/]+$/;
const KIT_PATTERN = /^[A-Z]{2,5}-\d{2}$/;

const HELP = `morphe-ui: copy Morphe UI components into your project

Usage (run it from your project, nothing to install, no account)
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz list [search]            List components, optionally filtered by a word
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz info <ID>                Show one component (for example UI-01-001)
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz add <ID | MO-code> ...   Copy components into ./morphe

You can give add one or more item IDs, a master code from the Morphe cart
(MO-...), or the whole copied cart text.

Options
  --dir <path>   Where add puts the files (default: ./morphe)
  --force        Let add overwrite items that already exist
  --ref <ref>    Read from another tag, branch or commit of the repository
  --json         Print list or info as JSON
  -h, --help     Show this help
  -v, --version  Show the version

Examples
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz list marquee
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz info UI-11-018
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz add UI-01-001 UI-11-018 --dir src/morphe
  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz add MO-0400G040000000000000045A

Source: https://github.com/${REPO}
Docs:   https://murat4760.github.io/morphe/
`;

class UserError extends Error {}

export async function readVersion() {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "package.json");
  return JSON.parse(await fs.readFile(file, "utf8")).version;
}

export function parseArgs(argv) {
  const positional = [];
  const flags = { dir: null, force: false, ref: null, json: false, help: false, version: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") flags.help = true;
    else if (arg === "--version" || arg === "-v") flags.version = true;
    else if (arg === "--json") flags.json = true;
    else if (arg === "--force") flags.force = true;
    else if (arg === "--dir" || arg === "--ref") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) throw new UserError(`${arg} needs a value.`);
      flags[arg.slice(2)] = value;
      i += 1;
    } else if (arg.startsWith("--dir=") || arg.startsWith("--ref=")) {
      const name = arg.slice(2, 5);
      flags[name] = arg.slice(6);
      if (!flags[name]) throw new UserError(`--${name} needs a value.`);
    } else if (arg.startsWith("-") && arg !== "-") throw new UserError(`Unknown option ${arg}. Try --help.`);
    else positional.push(arg);
  }
  return { positional, flags };
}

export function parseSelection(input) {
  const listedIds = [...new Set([...input.matchAll(ID_SEARCH)].map((m) => m[0].toUpperCase()))];
  const start = /\bMO[\s-]*0/i.exec(input);
  if (!start) return { ids: listedIds, numbers: [] };
  const rest = input.slice(start.index);
  const lineEnd = rest.search(/[\r\n]/);
  const firstId = rest.slice(2).search(/\b[A-Z]{2,5}-\d{2}-\d{3}\b/i);
  const ends = [lineEnd, firstId === -1 ? -1 : firstId + 2].filter((i) => i >= 0);
  const code = rest.slice(0, ends.length ? Math.min(...ends) : rest.length).trim();
  return { ids: listedIds, numbers: decode(code) };
}

function safeFileName(file) {
  if (typeof file !== "string" || !file || file.includes("\\") || file.includes("\0")) return false;
  if (file.startsWith("/") || /^[a-zA-Z]:/.test(file)) return false;
  const normalized = path.posix.normalize(file);
  return normalized === file && normalized !== ".." && !normalized.startsWith("../") && normalized !== ".";
}

function makeSource(fetchImpl, ref) {
  const url = (repoPath) => `${RAW_BASE}/${REPO}/${ref}/${repoPath}`;
  async function request(repoPath) {
    let response;
    try {
      response = await fetchImpl(url(repoPath), { signal: AbortSignal.timeout(30000) });
    } catch (error) {
      throw new UserError(`Could not reach GitHub (${error instanceof Error ? error.message : error}). Check your connection and try again.`);
    }
    if (response.status === 404) throw new UserError(`Not found in ${REPO} at ${ref}: ${repoPath}`);
    if (!response.ok) throw new UserError(`GitHub answered ${response.status} for ${repoPath}. Try again in a minute.`);
    return response;
  }
  const get = async (repoPath) => (await request(repoPath)).text();
  // Component files can be video, PDF or images, so they are kept as bytes.
  const getBytes = async (repoPath) => Buffer.from(await (await request(repoPath)).arrayBuffer());
  async function getJson(repoPath) {
    const text = await get(repoPath);
    try {
      return JSON.parse(text);
    } catch {
      throw new UserError(`${repoPath} at ${ref} is not valid JSON.`);
    }
  }
  return { get, getBytes, getJson };
}

const itemDir = (id) => `apps/web/library/items/${id.toLowerCase()}`;

async function loadManifest(source) {
  const manifest = await source.getJson("catalog/library-manifest.json");
  if (!Array.isArray(manifest.items)) throw new UserError("The library manifest has an unexpected shape.");
  return manifest.items;
}

function formatDeps(deps) {
  const entries = Object.entries(deps ?? {});
  return entries.length ? entries.map(([name, range]) => `${name}@${range}`).join(", ") : "none";
}

async function cmdList(args, flags, source, io) {
  const items = await loadManifest(source);
  const terms = args.join(" ").toLowerCase().split(/\s+/).filter(Boolean);
  const rows = items.filter((item) => {
    const hay = `${item.id} ${item.name} ${item.kit} ${item.category}`.toLowerCase();
    return terms.every((term) => hay.includes(term));
  });
  if (flags.json) {
    io.out(JSON.stringify(rows, null, 2));
    return 0;
  }
  if (!rows.length) {
    io.out(`No components match "${args.join(" ")}".`);
    return 0;
  }
  const width = Math.max(...rows.map((r) => r.id.length));
  for (const r of rows) io.out(`${r.id.padEnd(width)}  ${String(r.n).padStart(3)}  ${r.category.padEnd(10)}  ${r.name}`);
  io.out(`${rows.length} component${rows.length === 1 ? "" : "s"}. Use "info <ID>" for details, "add <ID>" to copy one.`);
  return 0;
}

async function cmdInfo(args, flags, source, io) {
  if (args.length !== 1) throw new UserError("Give one item ID, for example: info UI-01-001");
  const id = args[0].toUpperCase();
  if (!ID_PATTERN.test(id)) throw new UserError(`"${args[0]}" is not an item ID. IDs look like UI-01-001. Try "list" to search.`);
  let item;
  try {
    item = await source.getJson(`${itemDir(id)}/item.json`);
  } catch (error) {
    if (error instanceof UserError && /^Not found/.test(error.message)) throw new UserError(`No component ${id}. Try "list" to search.`);
    throw error;
  }
  if (flags.json) {
    io.out(JSON.stringify(item, null, 2));
    return 0;
  }
  const lines = [
    `${item.id} ${item.name}`,
    `  kit:        ${item.kit}`,
    `  category:   ${item.category}`,
    `  slots:      ${(item.slots ?? []).join(", ")}`,
    `  trigger:    ${item.trigger}`,
    `  weight:     ${item.weight}`,
    `  hero effect: ${item.heroEffect ? "yes" : "no"}`,
    `  licence:    ${item.licence}`,
    `  deps:       ${formatDeps(item.deps)}`,
    `  files:      ${(item.files ?? []).join(", ")}`,
    `  good for:   ${item.goodFor}`,
  ];
  if (item.source?.repo) lines.push(`  source:     ${item.source.repo} @ ${String(item.source.commit).slice(0, 12)}`);
  else if (item.source?.kind === "original") lines.push("  source:     Morphe original");
  if (item.changes?.length) lines.push("  changes:", ...item.changes.map((c) => `    - ${c}`));
  io.out(lines.join("\n"));
  return 0;
}

function validateItem(item, id) {
  if (!item || item.id !== id) throw new UserError(`Item ${id} has a broken item.json (id mismatch).`);
  if (!Number.isInteger(item.n)) throw new UserError(`Item ${id} has no valid number.`);
  if (!KIT_PATTERN.test(item.kit ?? "")) throw new UserError(`Item ${id} has an invalid kit.`);
  if (!Array.isArray(item.files) || !item.files.length) throw new UserError(`Item ${id} lists no files.`);
  for (const file of item.files) if (!safeFileName(file)) throw new UserError(`Item ${id} file ${file} leaves the item folder.`);
}

function mergeDeps(items) {
  const owners = new Map();
  for (const item of items) {
    for (const [name, range] of Object.entries(item.deps ?? {})) {
      if (!owners.has(name)) owners.set(name, new Map());
      const ranges = owners.get(name);
      if (!ranges.has(range)) ranges.set(range, []);
      ranges.get(range).push(item.id);
    }
  }
  const deps = {};
  for (const [name, ranges] of owners) {
    if (ranges.size > 1) {
      const detail = [...ranges].map(([range, ids]) => `${range} required by ${ids.join(", ")}`).join("; ");
      throw new UserError(`Dependency ranges for ${name} disagree: ${detail}`);
    }
    deps[name] = [...ranges.keys()][0];
  }
  return deps;
}

function thirdPartyText(items, licences) {
  const lines = ["# Third-party component notices", ""];
  for (const item of items) {
    lines.push(
      `## ${item.id} ${item.name}`,
      "",
      `Licence: ${item.licence}`,
      ...(item.source?.kind === "original"
        ? [`Source: Morphe original, inspired by ${item.source.inspiredBy.join("; ")}`]
        : [`Source: ${item.source.repo} commit ${item.source.commit}`, `Path: ${item.source.path}`]),
      `Changed: ${item.changes?.length ? "yes" : "no"}`,
      "",
    );
    if (item.changes?.length) lines.push(...item.changes.map((c) => `- ${c}`), "");
  }
  lines.push("## Licence texts", "");
  for (const kit of [...new Set(items.map((i) => i.kit))].sort()) {
    lines.push(`### ${kit}`, "", licences.get(kit).replace(/\s+$/, ""), "");
  }
  return `${lines.join("\n").trim()}\n`;
}

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function writeAtomic(target, contents) {
  const tmp = `${target}.tmp-${process.pid}`;
  await fs.writeFile(tmp, contents);
  await fs.rename(tmp, target);
}

async function cmdAdd(args, flags, source, io, cwd) {
  const input = args.join(" ");
  if (!input.trim()) throw new UserError("Give item IDs, a master code (MO-...) or the whole copied cart text.");
  let selection;
  try {
    selection = parseSelection(input);
  } catch (error) {
    throw new UserError(error instanceof Error ? error.message : String(error));
  }
  if (!selection.ids.length && !selection.numbers.length) throw new UserError("No item IDs or master code found in the input.");

  let ids = selection.ids;
  if (selection.numbers.length) {
    const manifest = await loadManifest(source);
    const byNumber = new Map(manifest.map((m) => [m.n, m.id]));
    const unknown = selection.numbers.filter((n) => !byNumber.has(n));
    if (unknown.length) throw new UserError(`The master code names item number${unknown.length === 1 ? "" : "s"} ${unknown.join(", ")}, which this version of the library does not have.`);
    const codeIds = selection.numbers.map((n) => byNumber.get(n));
    if (selection.ids.length) {
      const onlyCode = codeIds.filter((id) => !selection.ids.includes(id));
      const onlyList = selection.ids.filter((id) => !codeIds.includes(id));
      if (onlyCode.length || onlyList.length) {
        throw new UserError(`The master code and the listed IDs disagree. Only in the code: ${onlyCode.join(", ") || "none"}. Only in the list: ${onlyList.join(", ") || "none"}. Copy the cart again.`);
      }
    }
    ids = codeIds;
  }

  const target = path.resolve(cwd, flags.dir ?? "morphe");
  const items = [];
  for (const id of ids) {
    let item;
    try {
      item = await source.getJson(`${itemDir(id)}/item.json`);
    } catch (error) {
      if (error instanceof UserError && /^Not found/.test(error.message)) throw new UserError(`No component ${id}. Try "list" to search.`);
      throw error;
    }
    validateItem(item, id);
    items.push(item);
  }

  const conflicts = [];
  for (const item of items) if (await exists(path.join(target, item.id))) conflicts.push(path.join(target, item.id));
  if (conflicts.length && !flags.force) {
    throw new UserError(`Nothing was written. These already exist (use --force to replace them):\n${conflicts.join("\n")}`);
  }

  // Download everything first, so a failed download leaves your folder untouched.
  const downloaded = new Map();
  for (const item of items) {
    const files = new Map();
    for (const file of item.files) files.set(file, await source.getBytes(`${itemDir(item.id)}/${file}`));
    downloaded.set(item.id, files);
  }
  const usesUtils = items.filter((item) => [...downloaded.get(item.id).values()].some((bytes) => bytes.includes("@/lib/utils")));

  let existing = [];
  const metadataPath = path.join(target, "morphe.json");
  if (await exists(metadataPath)) {
    try {
      const metadata = JSON.parse(await fs.readFile(metadataPath, "utf8"));
      existing = Array.isArray(metadata.items) ? metadata.items : [];
    } catch (error) {
      throw new UserError(`Existing morphe.json cannot be parsed: ${error instanceof Error ? error.message : error}`);
    }
  }
  const incoming = new Set(items.map((i) => i.id));
  const retained = [];
  for (const old of existing) {
    if (ID_PATTERN.test(old?.id ?? "") && !incoming.has(old.id) && (await exists(path.join(target, old.id)))) retained.push(old);
  }
  const allItems = [...retained, ...items].sort((a, b) => a.n - b.n);
  const deps = mergeDeps(allItems);

  let utilsNote = "";
  if (usesUtils.length) {
    const pkg = await source.getJson("apps/web/package.json");
    const installed = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    for (const name of ["clsx", "tailwind-merge"]) {
      if (!installed[name]) throw new UserError(`The library package.json does not list ${name}, which lib/utils.ts needs.`);
      deps[name] = deps[name] ?? installed[name];
    }
  }

  const licences = new Map();
  for (const kit of new Set(allItems.map((i) => i.kit))) licences.set(kit, await source.get(`catalog/licences/${kit}.md`));
  const thirdParty = thirdPartyText(allItems, licences);
  const utils = usesUtils.length ? await source.get("apps/web/lib/utils.ts") : null;

  await fs.mkdir(target, { recursive: true });
  for (const item of items) {
    const dir = path.join(target, item.id);
    const staging = path.join(target, `.staging-${item.id}-${process.pid}`);
    await fs.rm(staging, { recursive: true, force: true });
    try {
      for (const [file, bytes] of downloaded.get(item.id)) {
        const out = path.join(staging, file);
        await fs.mkdir(path.dirname(out), { recursive: true });
        await fs.writeFile(out, bytes);
      }
      if (flags.force) await fs.rm(dir, { recursive: true, force: true });
      await fs.rename(staging, dir);
    } catch (error) {
      await fs.rm(staging, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
  }
  if (utils !== null) {
    const utilsPath = path.join(target, "lib", "utils.ts");
    if ((await exists(utilsPath)) && !flags.force) utilsNote = "lib/utils.ts already exists and was left as it is.";
    else {
      await fs.mkdir(path.dirname(utilsPath), { recursive: true });
      await fs.writeFile(utilsPath, utils);
    }
  }
  await writeAtomic(metadataPath, `${JSON.stringify({ items: allItems, deps }, null, 2)}\n`);
  await writeAtomic(path.join(target, "THIRD-PARTY.md"), thirdParty);

  io.out(`Copied ${items.length} item${items.length === 1 ? "" : "s"} to ${target}`);
  for (const item of items) io.out(`  ${item.id} ${item.name} (${item.licence})`);
  if (utils !== null && !utilsNote) io.out("  lib/utils.ts (the cn() helper these components import as @/lib/utils)");
  if (utilsNote) io.out(`  ${utilsNote}`);
  const depList = Object.entries(deps);
  if (depList.length) {
    io.out("");
    io.out("Install the packages these components need:");
    io.out(`  npm install ${depList.map(([name, range]) => `${name}@"${range}"`).join(" ")}`);
  } else io.out("\nNo extra npm packages needed.");
  if (usesUtils.length) io.out('Make "@/lib/utils" resolve to the copied lib/utils.ts, or point it at your own cn() helper.');
  io.out("Keep THIRD-PARTY.md with the components: it holds their licence texts and sources.");
  return 0;
}

const COMMANDS = { list: cmdList, info: cmdInfo, add: cmdAdd };

export async function run(argv, options = {}) {
  const io = {
    out: options.out ?? ((text) => console.log(text)),
    err: options.err ?? ((text) => console.error(text)),
  };
  const cwd = options.cwd ?? process.cwd();
  const fetchImpl = options.fetch ?? globalThis.fetch;
  try {
    const { positional, flags } = parseArgs(argv);
    if (flags.version) {
      io.out(await readVersion());
      return 0;
    }
    const [command, ...args] = positional;
    if (flags.help || !command || command === "help") {
      io.out(HELP);
      return flags.help || command === "help" || !argv.length ? 0 : 1;
    }
    const handler = COMMANDS[command];
    if (!handler) throw new UserError(`Unknown command "${command}". Use list, info or add (or --help).`);
    const ref = flags.ref ?? options.env?.MORPHE_REF ?? process.env.MORPHE_REF ?? DEFAULT_REF;
    if (!REF_PATTERN.test(ref)) throw new UserError(`"${ref}" is not a valid ref.`);
    if (typeof fetchImpl !== "function") throw new UserError("This Node.js has no fetch. Use Node 20 or later.");
    return await handler(args, flags, makeSource(fetchImpl, ref), io, cwd);
  } catch (error) {
    io.err(`morphe-ui: ${error instanceof Error ? error.message : error}`);
    return error instanceof UserError ? 1 : 2;
  }
}
