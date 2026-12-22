import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import semver from "semver";
import ts from "typescript";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(scriptDir, "..");
const repoRoot = path.resolve(webRoot, "..", "..");
const itemsRoot = path.join(webRoot, "library", "items");
const generatedPath = path.join(webRoot, "library", "index.generated.ts");
const manifestPath = path.join(repoRoot, "catalog", "library-manifest.json");
const kitsPath = path.join(repoRoot, "catalog", "kits.json");
const packagePath = path.join(webRoot, "package.json");

const slotValues = new Set([
  "hero",
  "menu",
  "gallery",
  "reviews",
  "booking",
  "location",
  "nav",
  "footer",
  "button",
  "background",
  "text",
  "wrapper",
]);
const categoryValues = new Set([
  "text",
  "background",
  "gallery",
  "menu",
  "nav",
  "proof",
  "booking",
  "status",
  "info",
  "3d",
]);
const triggerValues = new Set(["loop", "load", "scroll", "hover", "click"]);
const weightValues = new Set(["light", "medium", "webgl"]);
const codeExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const ignoredFileNames = new Set([".ds_store", "thumbs.db", "desktop.ini"]);
const contractKeys = new Set([
  "id",
  "n",
  "name",
  "kit",
  "category",
  "slots",
  "trigger",
  "weight",
  "heroEffect",
  "deps",
  "files",
  "source",
  "licence",
  "goodFor",
  "changes",
]);

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

function posix(file) {
  return file.split(path.sep).join("/");
}

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function listFilesRecursive(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (ignoredFileNames.has(entry.name.toLowerCase())) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listFilesRecursive(full)));
    else if (entry.isFile()) files.push(full);
  }
  return files.sort();
}

async function loadItemFolders(root = itemsRoot) {
  if (!(await exists(root))) return [];
  const entries = await fs.readdir(root, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

async function loadItems(root = itemsRoot, options = {}) {
  const folders = await loadItemFolders(root);
  const items = [];
  for (const folder of folders) {
    const dir = path.join(root, folder);
    const itemPath = path.join(dir, "item.json");
    if (!(await exists(itemPath))) {
      if (options.skipIncomplete) {
        options.warnings?.push(`${folder}: no item.json; skipped while building the index`);
        continue;
      }
      items.push({ folder, dir, itemPath, item: null, parseError: "is missing" });
      continue;
    }
    try {
      const item = JSON.parse(await fs.readFile(itemPath, "utf8"));
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new Error("must contain an object");
      }
      items.push({ folder, dir, itemPath, item });
    } catch (error) {
      items.push({
        folder,
        dir,
        itemPath,
        item: null,
        parseError: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return items;
}

function scriptKindFor(file) {
  const extension = path.extname(file).toLowerCase();
  if (extension === ".tsx") return ts.ScriptKind.TSX;
  if (extension === ".jsx") return ts.ScriptKind.JSX;
  if (extension === ".js" || extension === ".mjs" || extension === ".cjs") return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}

function analyseCodeImports(source, fileName) {
  const sourceFile = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, scriptKindFor(fileName));
  const imports = [];
  const problems = [];

  const moduleSpecifier = (node) => {
    if (!node) return null;
    if (ts.isStringLiteral(node)) return { specifier: node.text, nonStatic: false };
    return { specifier: null, nonStatic: true };
  };

  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const result = moduleSpecifier(node.moduleSpecifier);
      if (result?.nonStatic) problems.push("uses a non-static import or export specifier");
      if (result?.specifier) imports.push({ specifier: result.specifier, kind: "code" });
    }
    if (ts.isCallExpression(node)) {
      const isImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const isRequire = ts.isIdentifier(node.expression) && node.expression.text === "require";
      if ((isImport || isRequire) && node.arguments.length) {
        const [argument] = node.arguments;
        if (ts.isStringLiteral(argument)) imports.push({ specifier: argument.text, kind: "code" });
        else problems.push(`uses a non-static ${isImport ? "dynamic import" : "require"}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return { imports, problems };
}

function stripCssComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "");
}

function analyseCssImports(source) {
  const clean = stripCssComments(source);
  const found = new Map();
  const add = (specifier, kind) => {
    const trimmed = specifier.trim();
    if (trimmed) found.set(`${kind}:${trimmed}`, { specifier: trimmed, kind });
  };
  for (const match of clean.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']\s*\)?/gi)) add(match[1], "css-import");
  for (const match of clean.matchAll(/@import\s+url\(\s*([^"'\s)]+)\s*\)/gi)) add(match[1], "css-import");
  for (const match of clean.matchAll(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi)) add(match[2], "css-url");
  return [...found.values()];
}

function usesAnimationShorthand(source) {
  return /(^|[;{\s])animation\s*:/m.test(stripCssComments(source));
}

function packageName(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function withoutQuery(specifier) {
  return specifier.split(/[?#]/)[0];
}

async function resolveLocalImport(fromFile, specifier) {
  const clean = withoutQuery(specifier);
  const base = path.resolve(path.dirname(fromFile), clean);
  const candidates = [base];
  const extension = path.extname(base).toLowerCase();
  if ([".js", ".jsx", ".mjs", ".cjs"].includes(extension)) {
    const stem = base.slice(0, -extension.length);
    for (const candidateExtension of [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs"]) candidates.push(`${stem}${candidateExtension}`);
  }
  if (!extension) {
    for (const candidateExtension of [
      ".tsx",
      ".ts",
      ".jsx",
      ".js",
      ".mjs",
      ".cjs",
      ".css",
      ".json",
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".svg",
      ".woff",
      ".woff2",
    ]) {
      candidates.push(`${base}${candidateExtension}`);
    }
  }
  for (const candidateExtension of [".tsx", ".ts", ".jsx", ".js"]) candidates.push(path.join(base, `index${candidateExtension}`));
  for (const candidate of candidates) {
    if (await exists(candidate)) {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) return candidate;
    }
  }
  return null;
}

async function validateSpecifier(entry, relativeFile, file, reference, errors) {
  const { dir, item } = entry;
  const label = typeof item.id === "string" ? item.id : entry.folder;
  const specifier = reference.specifier;
  const clean = withoutQuery(specifier);

  if (/^(?:data|blob):/i.test(specifier)) return null;
  if (/^https?:\/\//i.test(specifier)) {
    errors.push(`${label}: ${relativeFile} references external URL ${specifier}`);
    return null;
  }
  if (specifier === "next" || specifier.startsWith("next/")) {
    errors.push(`${label}: ${relativeFile} imports forbidden Next.js module ${specifier}`);
    return null;
  }
  if (clean.startsWith(".")) {
    const resolved = await resolveLocalImport(file, clean);
    if (!resolved) {
      errors.push(`${label}: ${relativeFile} imports ${specifier}, which does not resolve`);
      return null;
    }
    const outside = path.relative(dir, resolved);
    if (outside.startsWith("..") || path.isAbsolute(outside)) {
      errors.push(`${label}: ${relativeFile} imports ${specifier}, outside its item folder`);
      return null;
    }
    return resolved;
  }
  if (specifier.startsWith("/")) {
    if (reference.kind === "css-url" && specifier.startsWith("/library/")) return null;
    errors.push(`${label}: ${relativeFile} imports absolute path ${specifier}`);
    return null;
  }
  if (specifier === "@/lib/utils") return null;
  if (specifier.startsWith("@/")) {
    errors.push(`${label}: ${relativeFile} imports ${specifier}; only @/lib/utils may be shared`);
    return null;
  }
  if (specifier.startsWith("node:")) {
    errors.push(`${label}: ${relativeFile} imports server-only module ${specifier}`);
    return null;
  }
  const pkg = packageName(specifier);
  if (pkg !== "react" && pkg !== "react-dom" && !Object.hasOwn(item.deps ?? {}, pkg)) {
    errors.push(`${label}: ${relativeFile} imports undeclared package ${pkg}`);
  }
  return null;
}

async function validateImports(entry, errors) {
  const { dir, item } = entry;
  const label = typeof item.id === "string" ? item.id : entry.folder;
  const declaredFiles = Array.isArray(item.files) ? item.files : [];
  const filesToScan = new Set(
    declaredFiles.filter((file) => codeExtensions.has(path.extname(file).toLowerCase()) || path.extname(file).toLowerCase() === ".css"),
  );
  filesToScan.add("demo.tsx");

  const graph = new Map();
  for (const relativeFile of filesToScan) {
    const file = path.join(dir, relativeFile);
    if (!(await exists(file))) continue;
    const source = await fs.readFile(file, "utf8");
    const extension = path.extname(relativeFile).toLowerCase();
    let references = [];
    let problems = [];
    if (codeExtensions.has(extension)) {
      ({ imports: references, problems } = analyseCodeImports(source, relativeFile));
    } else if (extension === ".css") {
      references = analyseCssImports(source);
      if (usesAnimationShorthand(source)) {
        problems.push("uses the animation shorthand; use animation longhands so utilities can override them");
      }
    }
    for (const problem of problems) errors.push(`${label}: ${relativeFile} ${problem}`);
    for (const reference of references) {
      const resolved = await validateSpecifier(entry, relativeFile, file, reference, errors);
      if (resolved) {
        const from = path.resolve(file);
        if (!graph.has(from)) graph.set(from, new Set());
        graph.get(from).add(path.resolve(resolved));
      }
    }
  }

  const component = path.resolve(path.join(dir, "component.tsx"));
  const reachable = new Set([component]);
  const stack = [component];
  while (stack.length) {
    const current = stack.pop();
    for (const next of graph.get(current) ?? []) {
      if (!reachable.has(next)) {
        reachable.add(next);
        stack.push(next);
      }
    }
  }
  for (const relativeFile of declaredFiles) {
    if (relativeFile === "component.tsx" || typeof relativeFile !== "string") continue;
    const absolute = path.resolve(path.join(dir, relativeFile));
    if ((await exists(absolute)) && !reachable.has(absolute)) {
      errors.push(`${label}: listed file ${relativeFile} is not reachable through imports starting at component.tsx`);
    }
  }
}

function validRelativeFile(file) {
  if (typeof file !== "string" || !file || file.includes("\\") || file.includes("\0")) return false;
  if (file.startsWith("/") || /^[a-zA-Z]:/.test(file)) return false;
  const normalized = path.posix.normalize(file);
  return normalized !== "." && normalized !== ".." && !normalized.startsWith("../") && normalized === file;
}

async function validateItem(entry, manifestById, kitById, installedRanges, errors) {
  const label = typeof entry.item?.id === "string" ? entry.item.id : entry.folder;
  if (!entry.item) {
    errors.push(`${entry.folder}: item.json ${entry.parseError}`);
    return;
  }
  const { item } = entry;
  for (const key of Object.keys(item)) {
    if (!contractKeys.has(key)) errors.push(`${label}: unknown key ${key}`);
  }

  const hasStringId = typeof item.id === "string" && item.id.trim().length > 0;
  if (!hasStringId) errors.push(`${entry.folder}: id must be a non-empty string`);
  if (hasStringId && entry.folder !== item.id.toLowerCase()) errors.push(`${label}: folder must be the lower-case item id`);

  const manifest = hasStringId ? manifestById.get(item.id) : null;
  if (!manifest) {
    errors.push(`${label}: id is not in catalog/library-manifest.json`);
  } else {
    for (const key of ["id", "n", "name", "kit", "category"]) {
      if (item[key] !== manifest[key]) errors.push(`${label}: ${key} differs from the manifest`);
    }
  }

  if (!Number.isInteger(item.n) || item.n < 1 || item.n > 2047) errors.push(`${label}: n must be an integer from 1 to 2047`);
  if (!categoryValues.has(item.category)) errors.push(`${label}: category must be a contract value`);
  if (!Array.isArray(item.slots) || item.slots.length === 0 || item.slots.some((slot) => !slotValues.has(slot))) {
    errors.push(`${label}: slots must use only the contract values`);
  }
  if (!triggerValues.has(item.trigger)) errors.push(`${label}: trigger is not a contract value`);
  if (!weightValues.has(item.weight)) errors.push(`${label}: weight is not a contract value`);
  if (typeof item.heroEffect !== "boolean") errors.push(`${label}: heroEffect must be boolean`);
  if (!item.deps || typeof item.deps !== "object" || Array.isArray(item.deps)) {
    errors.push(`${label}: deps must be an object`);
  } else {
    for (const [name, range] of Object.entries(item.deps)) {
      if (typeof range !== "string" || !range.trim()) {
        errors.push(`${label}: dependency ${name} has an empty range`);
      } else if (!semver.validRange(range)) {
        errors.push(`${label}: dependency ${name} has invalid range ${range}`);
      } else if (Object.hasOwn(installedRanges, name) && installedRanges[name] !== range) {
        errors.push(`${label}: dependency ${name} range ${range} differs from package.json range ${installedRanges[name]}`);
      }
    }
  }
  if (Object.hasOwn(item.deps ?? {}, "react") || Object.hasOwn(item.deps ?? {}, "react-dom")) {
    errors.push(`${label}: deps must not list react or react-dom`);
  }
  if (!Array.isArray(item.files) || item.files.length === 0 || item.files.some((file) => typeof file !== "string" || !file)) {
    errors.push(`${label}: files must be a non-empty string array`);
  } else {
    if (!item.files.includes("component.tsx")) errors.push(`${label}: files must include component.tsx`);
    if (item.files.includes("demo.tsx") || item.files.includes("item.json")) {
      errors.push(`${label}: files must not include demo.tsx or item.json`);
    }
    for (const file of item.files) {
      if (!validRelativeFile(file)) errors.push(`${label}: files entry ${file} must stay inside the item folder`);
    }
  }

  const kit = typeof item.kit === "string" ? kitById.get(item.kit) : null;
  if (typeof item.licence !== "string" || !item.licence.trim()) {
    errors.push(`${label}: licence is empty`);
  } else if (kit && item.licence !== kit.license.label) {
    errors.push(`${label}: licence ${item.licence} differs from catalog licence ${kit.license.label}`);
  }
  if (kit?.kind === "original" || item.source?.kind === "original") {
    const { kind, inspiredBy, ...upstream } = item.source ?? {};
    if (kit?.kind !== "original") errors.push(`${label}: source kind original needs an original kit`);
    else if (kind !== "original") errors.push(`${label}: an item from an original kit needs source kind original`);
    if (!Array.isArray(inspiredBy) || !inspiredBy.length || inspiredBy.some((idea) => typeof idea !== "string" || !idea.trim())) {
      errors.push(`${label}: source inspiredBy must name at least one idea or technique`);
    }
    if (Object.keys(upstream).length) errors.push(`${label}: an original source has no ${Object.keys(upstream).join(", ")}`);
  } else if (!item.source?.repo || !item.source?.commit || !item.source?.path) {
    errors.push(`${label}: source repo, commit or path is empty`);
  } else {
    if (kit && item.source.repo !== kit.repo) errors.push(`${label}: source repo differs from catalog repo ${kit.repo}`);
    if (!/^[0-9a-f]{40}$/.test(item.source.commit)) errors.push(`${label}: source commit must be a full 40-character commit id`);
  }
  if (typeof item.goodFor !== "string" || !item.goodFor.trim()) errors.push(`${label}: goodFor is empty`);
  if (!Array.isArray(item.changes) || item.changes.some((change) => typeof change !== "string")) errors.push(`${label}: changes must be a string array`);
  if (!(await exists(path.join(entry.dir, "demo.tsx")))) errors.push(`${label}: demo.tsx is missing`);

  const actualFiles = (await listFilesRecursive(entry.dir))
    .map((file) => posix(path.relative(entry.dir, file)))
    .filter((file) => file !== "demo.tsx" && file !== "item.json");
  const declared = Array.isArray(item.files) ? [...item.files].sort() : [];
  for (const file of declared) {
    if (!actualFiles.includes(file)) errors.push(`${label}: listed file ${file} is missing`);
  }
  for (const file of actualFiles) {
    if (!declared.includes(file)) errors.push(`${label}: unlisted file ${file} exists`);
  }

  await validateImports(entry, errors);
}

function entryId(entry) {
  return typeof entry.item?.id === "string" ? entry.item.id : entry.folder;
}

export async function loadAndValidate(selectedIds = [], options = {}) {
  const root = options.itemsRoot ?? itemsRoot;
  const manifestFile = options.manifestPath ?? manifestPath;
  const kitsFile = options.kitsPath ?? kitsPath;
  const packageFile = options.packagePath ?? packagePath;
  const warnings = [];
  const [manifest, kitsFileData, packageData, entries] = await Promise.all([
    readJson(manifestFile),
    readJson(kitsFile),
    readJson(packageFile),
    loadItems(root, { skipIncomplete: Boolean(options.skipIncomplete), warnings }),
  ]);
  const manifestById = new Map(manifest.items.map((item) => [item.id, item]));
  const kitById = new Map(kitsFileData.kits.map((kit) => [kit.id, kit]));
  const installedRanges = { ...(packageData.dependencies ?? {}), ...(packageData.devDependencies ?? {}) };
  const errors = [];
  const wanted = new Set(selectedIds.map((id) => id.toUpperCase()));
  const selected = wanted.size ? entries.filter((entry) => wanted.has(entryId(entry).toUpperCase())) : entries;

  if (wanted.size) {
    const present = new Set(selected.map((entry) => entryId(entry).toUpperCase()));
    for (const id of wanted) if (!present.has(id)) errors.push(`${id}: requested item folder was not found`);
  }

  const ids = new Map();
  const numbers = new Map();
  for (const entry of selected) {
    if (!entry.item) continue;
    const { id, n } = entry.item;
    if (typeof id === "string") {
      if (ids.has(id)) errors.push(`${id}: duplicate item id, also used by ${ids.get(id)}`);
      ids.set(id, entry.folder);
    }
    if (Number.isInteger(n)) {
      if (numbers.has(n)) errors.push(`${entry.item.id}: item number ${n} is also used by ${numbers.get(n)}`);
      numbers.set(n, entry.item.id);
    }
  }

  for (const entry of selected) await validateItem(entry, manifestById, kitById, installedRanges, errors);
  return { entries: selected, errors, warnings };
}

function serialisableItems(entries) {
  return entries
    .filter((entry) => entry.item)
    .map((entry) => entry.item)
    .sort((a, b) => a.n - b.n);
}

async function build() {
  const { entries, errors, warnings } = await loadAndValidate([], { skipIncomplete: true });
  if (errors.length) {
    throw new Error(["Cannot build the library index:", ...errors.map((error) => `- ${error}`)].join("\n"));
  }
  for (const warning of warnings) console.warn(`Warning: ${warning}`);
  const items = serialisableItems(entries);
  const kitsData = await readJson(kitsPath);
  const kitNames = Object.fromEntries(kitsData.kits.map((kit) => [kit.id, kit.name]));
  const folders = new Map(entries.map((entry) => [entry.item?.id, entry.folder]));
  const demoLines = items.map((item) => {
    const folder = folders.get(item.id);
    return `  ${JSON.stringify(item.id)}: () => import("./items/${folder}/demo"),`;
  });
  const source = `import type { ComponentType } from "react";
import type { Item } from "./types";

export const items: Item[] = ${JSON.stringify(items, null, 2)};

export const kitNames: Record<string, string> = ${JSON.stringify(kitNames, null, 2)};

export const demos: Record<string, () => Promise<{ default: ComponentType }>> = {
${demoLines.join("\n")}
};
`;
  await fs.mkdir(path.dirname(generatedPath), { recursive: true });
  await fs.writeFile(generatedPath, source, "utf8");
  return items.length;
}

async function check(selectedIds) {
  const { entries, errors } = await loadAndValidate(selectedIds);
  if (errors.length) {
    console.error(["Library check failed:", ...errors.map((error) => `- ${error}`)].join("\n"));
    process.exitCode = 1;
    return;
  }
  console.log(`Library check passed (${entries.length} item${entries.length === 1 ? "" : "s"}).`);
}

async function deps() {
  const [{ entries, errors }, pkg] = await Promise.all([loadAndValidate(), readJson(packagePath)]);
  if (errors.length) {
    console.error(["Library check failed before dependency audit:", ...errors.map((error) => `- ${error}`)].join("\n"));
    process.exitCode = 1;
    return;
  }
  const installed = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const needed = new Map();
  for (const item of serialisableItems(entries)) {
    for (const [name, range] of Object.entries(item.deps)) {
      if (!needed.has(name)) needed.set(name, new Map());
      const ranges = needed.get(name);
      if (!ranges.has(range)) ranges.set(range, []);
      ranges.get(range).push(item.id);
    }
  }
  const missing = [...needed].filter(([name]) => !Object.hasOwn(installed, name));
  const conflicts = [...needed].filter(([, ranges]) => ranges.size > 1);
  if (!missing.length && !conflicts.length) {
    console.log("All item dependencies are present in package.json.");
    return;
  }
  for (const [name, detail] of missing) {
    const ranges = [...detail.entries()].map(([range, items]) => `${range} required by ${items.join(", ")}`);
    console.log(`${name}: ${ranges.join("; ")}`);
  }
  for (const [name, detail] of conflicts) {
    const ranges = [...detail.entries()].map(([range, items]) => `${range} required by ${items.join(", ")}`);
    console.log(`${name} has conflicting ranges: ${ranges.join("; ")}`);
  }
  process.exitCode = 1;
}

export async function main(argv = process.argv.slice(2)) {
  const [command, ...args] = argv;
  try {
    if (command === "build") {
      const count = await build();
      console.log(`Built library index with ${count} item${count === 1 ? "" : "s"}.`);
    } else if (command === "check") {
      await check(args);
    } else if (command === "deps") {
      await deps();
    } else {
      console.error("Usage: node scripts/library.mjs <build|check [id...]|deps>");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
