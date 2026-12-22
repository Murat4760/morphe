import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "public", "demo");
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, "node_modules", "@alloyhtml", "css", "dist", "alloy.min.css"), path.join(out, "alloy.min.css"));
console.log("copied alloy.min.css");
