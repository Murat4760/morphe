import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
import { loadAndValidate } from "./library.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
const resolver = path.join(repo, "tools/morphe.mjs");
const scratch = path.join(repo, ".scratch");
const options = { encoding: "utf8", stdio: "pipe", windowsHide: true };

async function createProject(root, ids) {
  const out = path.join(root, "src/morphe");
  execFileSync(process.execPath, [resolver, "resolve", ...ids, "--out", out], options);
  const { items, deps } = JSON.parse(await fs.readFile(path.join(out, "morphe.json"), "utf8"));
  if (items.length !== ids.length || ids.some((id) => !items.some((item) => item.id === id))) {
    throw new Error("Resolver output does not match the requested IDs");
  }
  if ((await fs.readdir(out)).includes("lib")) {
    await fs.mkdir(path.join(root, "src/lib"));
    await fs.copyFile(path.join(out, "lib/utils.ts"), path.join(root, "src/lib/utils.ts"));
  }

  const write = (file, text) => fs.writeFile(path.join(root, file), text);
  await write("package.json", JSON.stringify({
    private: true,
    type: "module",
    scripts: { build: "tsc --noEmit && vite build" },
    dependencies: { react: "19", "react-dom": "19", ...deps },
    devDependencies: {
      vite: "8", "@vitejs/plugin-react": "6", tailwindcss: "4", "@tailwindcss/vite": "4",
      typescript: "5", "@types/react": "19", "@types/react-dom": "19",
    },
  }));
  await write("tsconfig.json", JSON.stringify({
    compilerOptions: {
      target: "ES2022", module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx",
      strict: true, skipLibCheck: true, allowJs: true, types: ["vite/client"],
      paths: { "@/*": ["./src/*"] },
    },
    files: ["src/main.tsx"],
  }));
  await write("vite.config.mjs", `
    import { fileURLToPath } from "node:url";
    import react from "@vitejs/plugin-react";
    import tailwindcss from "@tailwindcss/vite";
    export default {
      plugins: [react(), tailwindcss()],
      resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
      build: { cssCodeSplit: false, cssMinify: false, minify: false },
    };
  `);
  await write("index.html", '<div id="root"></div><script type="module" src="/src/main.tsx"></script>');
  execSync("npm install --prefer-offline --ignore-scripts --no-audit --no-fund", { ...options, cwd: root });
  return { items, deps };
}

async function checkOutput(root, item, deps) {
  const required = new Set(Object.keys(item.deps));
  const names = new Set();
  for (const file of item.files) {
    if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
    const source = await fs.readFile(path.join(root, "src/morphe", item.id, file), "utf8");
    if (source.includes("@/lib/utils")) {
      required.add("clsx");
      required.add("tailwind-merge");
    }
    const visit = (node) => {
      if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
        for (const match of node.text.matchAll(/(?:^|[\s:!])animate-(?:\[([\w-]+?)[_\]]|([\w-]+))/g)) {
          const name = match[1] ?? match[2];
          if (name !== "none") names.add(name);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest));
  }
  for (const pkg of required) {
    if (!deps[pkg]) throw new Error(`Missing dependency in morphe.json: ${pkg}`);
  }
  const assets = path.join(root, "dist/assets");
  const styles = (await fs.readdir(assets)).filter((file) => file.endsWith(".css"));
  if (!styles.length) throw new Error("Vite emitted no stylesheet");
  const css = (await fs.readFile(path.join(assets, styles[0]), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "");
  const keyframes = new Set([...css.matchAll(/@keyframes\s+["']?([\w-]+)/g)].map((match) => match[1]));
  const missing = [...names].filter((name) => !keyframes.has(name));
  if (missing.length) throw new Error(`Missing @keyframes in built CSS: ${missing.join(", ")}`);
}

async function buildItem(root, item, deps) {
  // One install, separate builds: another component must not supply this one's CSS.
  await fs.writeFile(path.join(root, "src/style.css"),
    `@import "tailwindcss" source(none);\n@source "./morphe/${item.id}";\n`);
  await fs.writeFile(path.join(root, "src/main.tsx"), `
    import { createRoot } from "react-dom/client";
    import * as component from "./morphe/${item.id}/component";
    import "./style.css";
    createRoot(document.getElementById("root")!).render(Object.keys(component).join(", "));
  `);
  execSync("npm run build --silent", { ...options, cwd: root });
  await checkOutput(root, item, deps);
}

function fail(id, error) {
  const detail = [error.stdout, error.stderr].filter(Boolean).join("\n").trim() || error.message;
  console.error(`${id}: FAIL ${detail}`);
  process.exitCode = 1;
}

async function main() {
  const args = [...new Set(process.argv.slice(2).map((id) => id.toUpperCase()))];
  // Catch unreferenced styles and undeclared imports even if npm hoists the package.
  const { entries, errors } = await loadAndValidate(args);
  const requested = args.length ? args : entries.map(({ folder }) => folder.toUpperCase());
  if (!requested.length) throw new Error("No library items to check");
  const ids = requested.filter((id) => {
    const issues = errors.filter((message) => message.toUpperCase().startsWith(`${id}:`));
    if (issues.length) fail(id, new Error(issues.map((message) => message.slice(id.length + 2)).join("\n")));
    return !issues.length;
  });
  if (!ids.length) return;

  // Keep the consumer outside apps/web so its node_modules cannot satisfy imports.
  await fs.mkdir(scratch, { recursive: true });
  const root = await fs.mkdtemp(path.join(scratch, "vite-check-"));
  try {
    const { items, deps } = await createProject(root, ids);
    for (const item of items) {
      try {
        await buildItem(root, item, deps);
        console.log(`${item.id}: PASS`);
      } catch (error) {
        fail(item.id, error);
      }
    }
  } catch (error) {
    for (const id of ids) fail(id, error);
  } finally {
    await fs.rm(root, { recursive: true, force: true, maxRetries: 3 });
  }
}

main().catch((error) => fail("vite-check", error));
