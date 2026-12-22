// Packs this package and copies the tarball into docs/downloads, which GitHub
// Pages serves. Run it from anywhere:  node packages/morphe-ui/scripts/pack-to-docs.mjs
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const downloads = path.resolve(packageDir, "..", "..", "docs", "downloads");
const { version } = JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8"));

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "morphe-ui-pack-"));
try {
  execSync(`npm pack --pack-destination "${temp}"`, { cwd: packageDir, stdio: ["ignore", "ignore", "inherit"] });
  const packed = path.join(temp, `morphe-ui-${version}.tgz`);
  fs.mkdirSync(downloads, { recursive: true });
  fs.copyFileSync(packed, path.join(downloads, `morphe-ui-${version}.tgz`));
  fs.copyFileSync(packed, path.join(downloads, "morphe-ui.tgz"));
  console.log(`Wrote docs/downloads/morphe-ui-${version}.tgz and docs/downloads/morphe-ui.tgz`);
  console.log(`Run:  npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz --help   (once the push has deployed)`);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
