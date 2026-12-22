import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const defaultBase = "http://127.0.0.1:4101";
const webRoot = path.resolve(import.meta.dirname, "..");
const outDir = path.join(webRoot, "public/library/loops");
const viewport = { width: 640, height: 480 };
const fps = 25;
const seconds = 4;

function usage() {
  throw new Error("Usage: node scripts/record-loops.mjs [port|base-url] [ITEM-ID ...] (WebGL requires ffmpeg on PATH)");
}

async function readItems(wanted) {
  const root = path.join(webRoot, "library/items");
  const folders = await fs.readdir(root, { withFileTypes: true });
  const items = [];
  for (const folder of folders) {
    if (!folder.isDirectory() || (wanted.size && !wanted.has(folder.name.toUpperCase()))) continue;
    const item = JSON.parse(await fs.readFile(path.join(root, folder.name, "item.json"), "utf8"));
    if (item.id.toLowerCase() !== folder.name) throw new Error(`Unexpected ID in ${folder.name}`);
    items.push(item);
  }
  return items.sort((a, b) => a.n - b.n);
}

async function checkFrame(buffer) {
  const { data, info } = await sharp(buffer).resize(160, 120).raw().toBuffer({ resolveWithObject: true });
  const channels = info.channels;
  const first = [data[0], data[1], data[2]];
  let varied = 0;
  const pixels = info.width * info.height;
  for (let pixel = 1; pixel < pixels; pixel += 1) {
    const offset = pixel * channels;
    const delta = Math.max(Math.abs(data[offset] - first[0]), Math.abs(data[offset + 1] - first[1]), Math.abs(data[offset + 2] - first[2]));
    if (delta > 12) varied += 1;
  }
  const variance = varied / pixels;
  if (variance < 0.01) throw new Error(`Frame is blank or nearly blank (${(variance * 100).toFixed(2)}% varied pixels)`);
}

async function settle(page, item) {
  const frame = page.locator(`[data-frame-item="${item.id}"]`);
  await frame.waitFor({ timeout: 10_000 });
  await frame.locator("[data-preview-loading]").waitFor({ state: "detached", timeout: 15_000 });
  if (await frame.locator("[data-preview-error]").count()) throw new Error("Demo failed to load");
  await frame.evaluate(async (root, webgl) => {
    await document.fonts.ready;
    await Promise.all([...root.querySelectorAll("img")].map(async (image) => {
      image.loading = "eager";
      await image.decode();
    }));
    // Aurora's 2.4s intro advances by at most 50ms per repaint on a busy GPU.
    let last = performance.now();
    let remaining = webgl ? 2700 : 1600;
    while (remaining > 0) {
      const now = await new Promise(requestAnimationFrame);
      remaining -= Math.min(now - last, 50);
      last = now;
    }
  }, item.weight === "webgl", { timeout: 30_000 });
}

async function recordClip(page, target) {
  // Sample by presentation time, not callback count: capture rate varies under load.
  const samples = [];
  const capture = Promise.withResolvers();
  let start;
  let previous;
  await page.screencast.start({
    size: viewport,
    quality: 92,
    onFrame({ data, timestamp }) {
      start ??= timestamp;
      while (samples.length < seconds * fps && samples.length * 1000 / fps < timestamp - start) {
        samples.push(previous);
      }
      previous = data;
      if (timestamp - start >= seconds * 1000) capture.resolve();
    },
  });
  const timeout = setTimeout(() => capture.reject(new Error("Timed out waiting for four seconds of video")), 15_000);
  try {
    await capture.promise;
  } finally {
    clearTimeout(timeout);
    await page.screencast.stop();
  }
  for (const sample of new Set(samples)) await checkFrame(sample);
  execFileSync("ffmpeg", [
    "-v", "error", "-f", "mjpeg", "-framerate", String(fps), "-i", "pipe:0",
    "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", "-threads", "2",
    "-cpu-used", "4", "-crf", "27", "-b:v", "380k", target,
  ], { input: Buffer.concat(samples), windowsHide: true });
}

async function recordItem(browser, baseUrl, item, scratch) {
  const lower = item.id.toLowerCase();
  const webgl = item.weight === "webgl";
  const page = await browser.newPage({ viewport, reducedMotion: "no-preference" });
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  try {
    const response = await page.goto(`${baseUrl}/library/frame/${lower}`, { waitUntil: "networkidle", timeout: 30_000 });
    if (!response?.ok()) throw new Error(`Frame returned HTTP ${response?.status() ?? "none"}`);
    await settle(page, item);
    const posterPng = await page.screenshot({ type: "png" });
    await checkFrame(posterPng);
    const poster = `${lower}.webp`;
    const clip = `${lower}.webm`;
    await sharp(posterPng).webp({ quality: 84 }).toFile(path.join(scratch, poster));
    if (webgl) await recordClip(page, path.join(scratch, clip));

    if (consoleErrors.length) throw new Error(`Console errors: ${consoleErrors.join(" | ")}`);
    if (await page.locator("[data-preview-loading], [data-preview-error]").count()) throw new Error("Demo not ready");
    for (const file of webgl ? [poster, clip] : [poster]) {
      await fs.rename(path.join(scratch, file), path.join(outDir, file));
    }
    console.log(`${item.id}: poster${webgl ? " and 4s webm" : ""} recorded`);
  } finally {
    await page.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help")) usage();
  let baseUrl = defaultBase;
  if (/^\d+$/.test(args[0])) baseUrl = `http://127.0.0.1:${args.shift()}`;
  else if (/^https?:\/\//i.test(args[0])) baseUrl = args.shift().replace(/\/$/, "");
  const wanted = new Set(args.map((id) => id.toUpperCase()));
  const items = await readItems(wanted);
  const missing = [...wanted].filter((id) => !items.some((item) => item.id === id));
  if (missing.length) throw new Error(`Unknown item IDs: ${missing.join(", ")}`);
  if (!items.length) throw new Error("No items to record");

  await fs.mkdir(outDir, { recursive: true });
  const tempRoot = path.join(webRoot, ".scratch");
  await fs.mkdir(tempRoot, { recursive: true });
  const scratch = await fs.mkdtemp(path.join(tempRoot, "record-loops-"));
  let browser;
  const failures = [];
  try {
    // RECORD_CHANNEL=chrome uses the installed Chrome with WebGPU on, so WebGPU items record their real output, not the fallback.
    const channel = process.env.RECORD_CHANNEL;
    browser = await chromium.launch(channel ? { channel, headless: true, args: ["--enable-unsafe-webgpu", "--enable-features=Vulkan,WebGPU"] } : { headless: true });
    for (const item of items) {
      try {
        await recordItem(browser, baseUrl, item, scratch);
      } catch (error) {
        failures.push(`${item.id}: ${error instanceof Error ? error.message : error}`);
      }
    }
  } finally {
    try {
      await browser?.close();
    } finally {
      await fs.rm(scratch, { recursive: true, force: true });
    }
  }
  if (failures.length) throw new Error(`Recording failed:\n${failures.join("\n")}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
