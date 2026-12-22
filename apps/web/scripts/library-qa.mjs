import assert from "node:assert/strict";
import { stripVTControlCharacters } from "node:util";
import { chromium } from "playwright";
import { storageKey } from "../lib/cart-storage.mjs";
import { decode, encode } from "../lib/master-code.mjs";

const baseUrl = process.argv[2]?.replace(/\/$/, "");
if (!baseUrl) throw new Error("Usage: node scripts/library-qa.mjs <base-url>");

const blur = "UI-01-001";
const aurora = "UI-10-001";
const marquee = "UI-11-018";
const desktop = { width: 1440, height: 900 };
const phone = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true };
const shortPhone = { ...phone, viewport: { width: 375, height: 667 } };
const clipboard = { permissions: ["clipboard-read", "clipboard-write"] };
const card = (page, id) => page.locator(`[data-library-card="${id}"]`);
const preview = (page, id) => page.locator(`[data-preview-item="${id}"]`);
const button = (root, name) => root.getByRole("button", { name, exact: true });
const cart = (page, count) => button(page, `Cart ${count}`);
const drawer = (page) => page.getByRole("dialog", { name: "Library cart" });
const center = (locator) => locator.evaluate((el) => el.scrollIntoView({ block: "center" }));
const checks = [];

function check(name, run, options = {}) {
  checks.push({ name, run, options });
}

async function visit(page, suffix = "") {
  const response = await page.goto(`${baseUrl}/library${suffix}`);
  assert.ok(response.ok(), `${response.url()} returned ${response.status()}`);
  await page.locator(suffix.startsWith("/") ? "[data-preview-item]" : "[data-library-grid]").waitFor();
}

async function show(page, id) {
  const frame = preview(page, id);
  // At most four previews autoplay. Put the target at the top so it is first in line when several loops are in view.
  await frame.evaluate((el) => el.scrollIntoView({ block: "start" }));
  return frame;
}

async function expectPoster(frame, id) {
  const image = frame.locator(`img[src="/library/loops/${id.toLowerCase()}.webp"]`);
  await image.waitFor();
  await image.evaluate((el) => el.decode());
  assert.equal(await frame.locator("video, canvas, h1, figure").count(), 0, `${id} still running`);
}

async function playing(page) {
  await page.waitForFunction((id) => {
    const video = document.querySelector(`[data-preview-item="${id}"] video`);
    return video?.muted && video.loop && !video.paused && video.currentTime > 0;
  }, aurora);
}

async function expectFocus(locator) {
  await locator.and(locator.page().locator(":focus")).waitFor({ timeout: 1500 });
}

async function expectReachable(locator) {
  assert.ok(await locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  }), "Remove is clipped by the cart footer");
}

function seed(page, stored) {
  return page.addInitScript(([key, value]) => localStorage.setItem(key, value), [storageKey, stored]);
}

function refuseClipboard(page) {
  return page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => { throw new DOMException("Refused", "NotAllowedError"); } },
    });
  });
}

async function copyCart(page, ids) {
  const dialog = drawer(page);
  await button(dialog, "Copy master ID").click();
  await button(dialog, "Copied").waitFor();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  const numbers = { [blur]: 12, [aurora]: 36, [marquee]: 101 };
  assert.deepEqual(decode(text.split("\n")[0].split(": ")[1]), ids.map((id) => numbers[id]).sort((a, b) => a - b));
  assert.deepEqual(text.split("\n").slice(1, -1).map((line) => line.split(" ")[0]), ids);
  return text;
}

check("bad master codes fail clearly", () => {
  const valid = encode([1, 21, 101]);
  assert.deepEqual(decode(valid), [1, 21, 101]);
  assert.throws(() => decode(valid.slice(0, -1)), /too short|checksum|length|truncated|mistyped|canonical/i);
  const last = valid.at(-1);
  const replacement = last === "0" ? "1" : "0";
  assert.throws(() => decode(`${valid.slice(0, -1)}${replacement}`), /checksum/i);
  assert.throws(() => decode("MO-!!!!"), /character|too short|length|truncated|mistyped|canonical/i);
});

for (const [name, value, count] of [
  ["unknown IDs", JSON.stringify(["UI-99-999", blur]), 1],
  ["corrupt JSON", "not-json", 0],
]) {
  check(`cart ignores ${name}`, async (page) => {
    await seed(page, value);
    await visit(page);
    await cart(page, count).click();
    await drawer(page).getByText(count ? blur : /cart is empty/).waitFor();
  });
}

check("clipboard refusal keeps the complete master text selectable", async (page) => {
  await refuseClipboard(page);
  await visit(page);
  await card(page, blur).getByRole("button", { name: /^Add to cart/ }).click();
  await cart(page, 1).click();
  await button(drawer(page), "Copy master ID").click();
  const fallback = drawer(page).locator("textarea");
  const text = await fallback.inputValue();
  assert.match(text, /^Morphe master ID: MO-[0-9A-Z]+\n/);
  assert.match(text, /\nUI-01-001 Text effect \(text\)\n/);
  assert.match(text, /\nUse the morphe skill to place these\.$/);
  await page.keyboard.press("Tab");
  await expectFocus(fallback);
  assert.deepEqual(await fallback.evaluate((el) => [el.selectionStart, el.selectionEnd]), [0, text.length]);
});

check("one broken preview is isolated to its card", async (page) => {
  await visit(page, `?breakPreview=${blur}`);
  await card(page, blur).locator(`[data-preview-error="${blur}"]`).waitFor();
  await card(page, aurora).waitFor();
  assert.equal(await page.locator("[data-preview-error]").count(), 1);
});

check("off-screen demos, recorded loops and live WebGL unmount", async (page) => {
  await visit(page);
  const text = await show(page, blur);
  await text.locator("h1").waitFor();
  const frame = await show(page, aurora);
  await playing(page);
  await page.evaluate(() => scrollTo(0, 0));
  await frame.locator("video").waitFor({ state: "detached" });
  await center(frame);
  await playing(page);
  await button(frame, "Run live").click();
  await frame.locator("canvas").waitFor();
  const canvases = page.locator('[data-preview-weight="webgl"] canvas');
  assert.equal(await canvases.count(), 1);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  for (const id of [blur, aurora]) {
    await page.locator(`[data-preview-item="${id}"][data-preview-state="unmounted"]`).waitFor();
  }
  assert.equal(await canvases.count(), 0);
  assert.equal(await frame.locator("video").count(), 0);
  assert.equal(await text.locator("h1").count(), 0);
}, { viewport: { width: 375, height: 700 } });

// E = foundation-review-experience; S = foundation-review-seen-in-page.
check("E1 Marquee fits the phone detail page and stays mounted", async (page) => {
  await visit(page, `/${marquee.toLowerCase()}`);
  const frame = preview(page, marquee);
  await frame.locator("figure").first().waitFor();
  const result = await frame.evaluate(async (el) => {
    let changes = 0;
    const observer = new MutationObserver((records) => { changes += records.length; });
    observer.observe(el, { attributeFilter: ["data-preview-state"] });
    for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
    observer.disconnect();
    const { left, right, width, height } = el.getBoundingClientRect();
    return { changes, left, right, width, height, scrollWidth: document.documentElement.scrollWidth };
  });
  assert.ok(result.scrollWidth <= 375 && result.left >= 0 && result.right <= 375 &&
    result.width >= 280 && Math.abs(result.height - result.width * 0.75) < 6, JSON.stringify(result));
  assert.equal(result.changes, 0, "Marquee toggled while stationary");
  await frame.getByRole("figure").first().waitFor();
}, phone);

for (const mode of ["blocked methods", "blocked getter", "quota exceeded"]) {
  check(`E2 ${mode}: add, count, copy and clear in memory`, async (page) => {
    await page.addInitScript(({ mode, aurora, key }) => {
      const deny = () => { throw new DOMException("Access denied", "SecurityError"); };
      if (mode === "blocked getter") {
        Object.defineProperty(window, "localStorage", { get: deny });
      } else if (mode === "quota exceeded") {
        localStorage.setItem(key, JSON.stringify([aurora]));
        Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
      } else {
        Storage.prototype.getItem = Storage.prototype.setItem = Storage.prototype.removeItem = deny;
      }
    }, { mode, aurora, key: storageKey });
    const ids = mode === "quota exceeded" ? [aurora, blur] : [blur];
    await visit(page);
    await cart(page, ids.length - 1).waitFor();
    await card(page, blur).getByRole("button", { name: /^Add to cart/ }).click();
    await page.locator("[data-library-grid]").waitFor();
    await card(page, blur).getByRole("button", { name: /^Remove/ }).waitFor();
    await cart(page, ids.length).click();
    await drawer(page).getByText(/session/i).waitFor();
    await copyCart(page, ids);
    await button(drawer(page), "Clear").click();
    await drawer(page).getByText(/cart is empty/).waitFor();
    await page.keyboard.press("Escape");
    await cart(page, 0).waitFor();
  }, clipboard);
}

async function fillCart(page) {
  const ids = await page.locator("[data-library-card]").evaluateAll((cards) =>
    cards.slice(0, 30).map((el) => el.dataset.libraryCard));
  assert.ok(ids.length >= 3);
  await page.evaluate(([ids, key]) => {
    localStorage.setItem(key, JSON.stringify(ids));
    window.dispatchEvent(new StorageEvent("storage", { key }));
  }, [ids, storageKey]);
  await cart(page, ids.length).click();
  return ids;
}

check("E3 refused copy leaves the phone cart readable and Remove reachable", async (page) => {
  await refuseClipboard(page);
  await visit(page);
  const ids = await fillCart(page);
  const dialog = drawer(page);
  const clear = button(dialog, "Clear");
  const before = await clear.boundingBox();
  await button(dialog, "Copy master ID").click();
  const fallback = dialog.locator("textarea");
  assert.equal((await fallback.inputValue()).split("\n").length, ids.length + 2);
  assert.ok((await clear.boundingBox()).height <= before.height + 1, "Clear stretched alongside the fallback");
  const remove = dialog.getByRole("button", { name: /^Remove/ }).first();
  await expectReachable(remove);
  await page.keyboard.press("Tab");
  await expectFocus(fallback);
  const usable = await fallback.evaluate((el) => el.selectionStart === 0 && el.selectionEnd === el.value.length &&
    el.clientHeight > 0 && el.clientHeight <= innerHeight / 4 && el.scrollHeight > el.clientHeight);
  assert.ok(usable, "fallback must be bounded, scrollable and selected");
  await page.keyboard.press("Escape");
  await cart(page, ids.length).click();
  await button(dialog, "Close").press("Tab");
  await expectFocus(remove);
  await expectReachable(remove);
}, shortPhone);

check("E4 editing the cart resets Copied without changing the clipboard", async (page) => {
  const ids = [blur, marquee, aurora];
  await seed(page, JSON.stringify(ids));
  await visit(page);
  await cart(page, 3).click();
  const original = await copyCart(page, ids);
  const dialog = drawer(page);
  await dialog.getByRole("listitem").filter({ hasText: blur }).getByRole("button").click();
  await page.keyboard.press("Escape");
  await cart(page, 2).click();
  await button(dialog, "Copy master ID").waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), original);
  await copyCart(page, ids.slice(1));
}, clipboard);

check("E5 mid-query edits keep the caret, URL and results in sync", async (page) => {
  await visit(page);
  const input = page.getByRole("searchbox");
  const query = (value) => page.waitForURL((url) => url.searchParams.get("q") === value, { timeout: 5000 });
  await input.fill("ditring");
  await query("ditring");
  for (const key of ["Home", "ArrowRight", "ArrowRight", "ArrowRight", "h"]) await input.press(key);
  await query("dithring");
  await page.waitForTimeout(500); // Let delayed navigation commit between the two keystrokes.
  assert.equal(await input.evaluate((el) => el.selectionStart), 4);
  await input.press("e");
  assert.equal(await input.inputValue(), "dithering");
  await query("dithering");
  await card(page, aurora).waitFor();
});

check("E5 fast typing does not lose search keystrokes", async (page) => {
  await visit(page);
  const input = page.getByRole("searchbox");
  await input.pressSequentially("dithering", { delay: 5 });
  await page.waitForURL((url) => url.searchParams.get("q") === "dithering", { timeout: 5000 });
  await page.waitForTimeout(300);
  assert.equal(await input.inputValue(), "dithering");
  await card(page, aurora).waitFor();
});

check("E18 paging keeps a shareable URL and browser history", async (page) => {
  await visit(page);
  assert.equal(await page.locator("[data-library-card]").count(), 48);
  const first = await page.locator("[data-library-card]").first().getAttribute("data-library-card");
  await page.getByRole("navigation", { name: "Library pages" }).getByRole("link", { name: "Page 2" }).click();
  await page.waitForURL((url) => url.searchParams.get("page") === "2");
  const second = await page.locator("[data-library-card]").first().getAttribute("data-library-card");
  assert.notEqual(second, first);
  await page.waitForTimeout(500); // Let the Next.js router settle on page 2 before going back; an instant Back can race it.
  await page.goBack();
  await page.waitForURL((url) => !url.searchParams.has("page"));
  await card(page, first).waitFor();
  assert.equal(await page.locator("[data-library-card]").first().getAttribute("data-library-card"), first);
});

for (const reduced of [false, true]) {
  check(`E6 no ${reduced ? "reduced-motion" : "off-screen"} WebM requests`, async (page) => {
    const requests = new Set();
    page.on("request", (request) => {
      const path = new URL(request.url()).pathname;
      if (path.endsWith(".webm")) requests.add(path);
    });
    await visit(page);
    const frame = preview(page, aurora);
    if (reduced) {
      await center(frame);
      await button(frame, "Play").waitFor();
    } else {
      assert.ok((await frame.boundingBox()).y >= page.viewportSize().height);
    }
    await page.waitForLoadState("networkidle");
    assert.equal(requests.size, 0, `${requests.size} loops downloaded before visibility or consent`);
    if (reduced) await button(frame, "Play").press("Enter");
    else await center(frame);
    await playing(page);
    assert.ok(requests.has(`/library/loops/${aurora.toLowerCase()}.webm`));
  }, { ...phone, reducedMotion: reduced ? "reduce" : "no-preference" });
}

check("E7 Marquee pauses on hover, moves on leave and supports keyboard pause", async (page) => {
  await visit(page, "?q=Marquee");
  const frame = await show(page, marquee);
  const strip = frame.locator(".animate-marquee").first();
  await frame.getByRole("figure").first().waitFor();
  await frame.hover();
  const motion = () => strip.evaluate(async (el) => {
    const x = () => el.getBoundingClientRect().x;
    const start = x();
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
    return Math.abs(x() - start);
  });
  assert.ok(await motion() < 0.1, "reviews move under the pointer");
  await page.mouse.move(0, 0);
  assert.ok(await motion() > 0.1, "reviews did not resume");
  await button(frame, "Pause").press("Enter");
  await expectPoster(frame, marquee);
  await button(frame, "Resume").press("Space");
  await strip.waitFor();
  assert.ok(await motion() > 0.1);
});

check("E7 keyboard Pause and Resume control the recorded loop", async (page) => {
  await visit(page);
  const frame = await show(page, aurora);
  await playing(page);
  await button(frame, "Pause").press("Space");
  await expectPoster(frame, aurora);
  await button(frame, "Resume").press("Enter");
  await playing(page);
});

for (const id of [blur, aurora]) {
  check(`E7/E8 ${id} stays still on hover until Play and can Stop`, async (page) => {
    await visit(page);
    const frame = await show(page, id);
    const play = button(frame, "Play");
    await play.waitFor();
    await frame.hover();
    await expectPoster(frame, id);
    const box = await frame.boundingBox();
    const control = await play.boundingBox();
    assert.ok(control.y > box.y + box.height / 2 || control.y + control.height < box.y + box.height / 2,
      "Play covers the middle of the sample");
    await play.press("Enter");
    if (id === aurora) await playing(page);
    else await frame.locator("h1").waitFor();
    await button(frame, "Stop").press("Space");
    await expectPoster(frame, id);
    await play.waitFor();
  }, { reducedMotion: "reduce" });
}

async function settledHeadline(page) {
  const frame = await show(page, blur);
  await page.waitForFunction((id) => {
    const words = document.querySelectorAll(`[data-preview-item="${id}"] h1 [aria-hidden]`);
    return words.length > 0 && [...words].every((word) => getComputedStyle(word).opacity === "1");
  }, blur);
  await page.evaluate(() => document.fonts.ready);
  return frame;
}

for (const width of [1440, 768, 280]) {
  check(`${width === 280 ? "S1" : "E9"} Text effect fits at ${width}px`, async (page) => {
    await visit(page);
    const frame = await settledHeadline(page);
    if (width === 280) {
      // Keep the window wide: viewport breakpoints must not enlarge a narrow card.
      await frame.evaluate((el) => { el.parentElement.style.width = "280px"; });
      assert.equal((await frame.boundingBox()).width, 280);
    }
    const clipped = await frame.evaluate((el) => {
      const bounds = el.getBoundingClientRect();
      return [...el.querySelectorAll("h1 [aria-hidden]")].filter((word) => {
        const r = word.getBoundingClientRect();
        return r.left < bounds.left || r.right > bounds.right || r.top < bounds.top || r.bottom > bounds.bottom;
      }).map((el) => el.textContent);
    });
    assert.deepEqual(clipped, []);
  }, { viewport: width === 768 ? { width, height: 900 } : desktop });
}

check("E10 Hero dithering starts on the settled demo and loops for four seconds", async (page) => {
  await visit(page);
  const frame = await show(page, aurora);
  await playing(page);
  const stats = await frame.locator("video").evaluate(async (video) => {
    video.pause();
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    // Compare decoded frames, not the poster or the page behind the recording.
    async function sample(time) {
      const seek = new Promise((resolve) => video.addEventListener("seeked", resolve, { once: true }));
      video.currentTime = time;
      await seek;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let ink = 0;
      let gradient = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] < 145) ink++;
        if (data[i] - data[i + 2] > 24) gradient++;
      }
      return { ink, gradient };
    }
    return { duration: video.duration, middle: await sample(1.5), start: [await sample(0), await sample(0.04)] };
  }, undefined, { timeout: 5000 });
  const settled = stats.start.every(({ ink, gradient }) =>
    ink > stats.middle.ink / 2 && gradient > stats.middle.gradient / 3);
  assert.ok(settled && Math.abs(stats.duration - 4) <= 0.15, `expected settled opening frames and 4s: ${JSON.stringify(stats)}`);
});

check("E11 missing WebGL 2 gives a message and returns to the recording", async (page) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : original.call(this, type, ...args);
    };
  });
  await visit(page);
  const frame = await show(page, aurora);
  await playing(page);
  await button(frame, "Run live").click();
  await frame.getByText(/unavailable/i).waitFor();
  await playing(page); // The card returns to the recording by itself.
  assert.equal(await frame.locator("canvas, [data-preview-error]").count(), 0);
});

check("E12 swiping an empty cart locks the phone page only until close", async (page) => {
  await visit(page);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", {
    type, touchPoints: y ? [{ x: 184, y }] : [],
  });
  async function swipe() {
    await touch("touchStart", 620);
    for (let i = 1; i <= 12; i++) await touch("touchMove", 620 - i * 28);
    await page.waitForTimeout(200); // Hold before lifting so a fling cannot consume the Close tap.
    await touch("touchEnd");
  }
  await cart(page, 0).tap();
  await drawer(page).waitFor();
  const top = await page.evaluate(() => scrollY);
  await swipe();
  assert.equal(await page.evaluate(() => scrollY), top, "page moved behind the drawer");
  await button(drawer(page), "Close").tap();
  await drawer(page).waitFor({ state: "hidden" });
  await swipe();
  await page.waitForFunction((top) => scrollY > top, top);
}, phone);

check("E12 wheel at the end of the cart does not scroll the grid", async (page) => {
  await visit(page);
  await fillCart(page);
  const list = drawer(page).locator(".overflow-y-auto");
  const top = await page.evaluate(() => scrollY);
  await list.hover();
  await page.mouse.wheel(0, 50000);
  await page.waitForFunction(() => {
    const el = document.querySelector("dialog .overflow-y-auto");
    return el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
  });
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(200); // Wheel dispatch returns before compositor scrolling finishes.
  assert.equal(await page.evaluate(() => scrollY), top);
}, { viewport: shortPhone.viewport });

check("E13 keyboard removal focuses the next Remove in displayed order", async (page) => {
  // The cart groups by slot, so the next visible row need not be the next ID added.
  await seed(page, JSON.stringify([marquee, blur, aurora]));
  await visit(page);
  await cart(page, 3).press("Enter");
  const dialog = drawer(page);
  await expectFocus(button(dialog, "Close"));
  await page.keyboard.press("Tab");
  const remove = dialog.getByRole("button", { name: /^Remove/ });
  await expectFocus(remove.first());
  await page.keyboard.press("Enter");
  await remove.nth(2).waitFor({ state: "detached" });
  await expectFocus(remove);
  const focusedRow = await remove.evaluateAll((buttons) => buttons.indexOf(document.activeElement) + 1);
  assert.equal(focusedRow, 1, `focus skipped to Remove ${focusedRow} instead of the first surviving row`);
});

check("E13 keyboard Clear focuses Close", async (page) => {
  await seed(page, JSON.stringify([blur, marquee, aurora]));
  await visit(page);
  await cart(page, 3).press("Enter");
  const dialog = drawer(page);
  await button(dialog, "Clear").press("Space");
  await dialog.getByText(/cart is empty/).waitFor();
  await expectFocus(button(dialog, "Close"));
});

check("E14 search hint meets 4.5:1 contrast", async (page) => {
  await visit(page);
  const ratio = await page.getByRole("searchbox").evaluate((input) => {
    if (!input.placeholder || !input.matches(":placeholder-shown")) return 0;
    const style = getComputedStyle(input, "::placeholder");
    // Canvas resolves CSS color spaces and blends translucent ink over the field.
    const ctx = document.createElement("canvas").getContext("2d");
    function luminance(color, opacity) {
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (value) => {
        const s = value / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    const paper = luminance(getComputedStyle(input).backgroundColor, 1);
    const ink = luminance(style.color, Number(style.opacity));
    return (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
  });
  assert.ok(ratio >= 4.5, `placeholder contrast ${ratio.toFixed(2)}:1`);
});

check("E15 first phone preview plays without scrolling", async (page) => {
  await visit(page);
  const first = page.locator("[data-preview-item]").first();
  const box = await first.boundingBox();
  assert.ok(box.y + box.height / 4 <= phone.viewport.height, `preview starts at ${box.y}px, height ${box.height}px`);
  await first.locator("h1").waitFor();
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}, phone);

check("E16 keyboard Replay restarts the settled headline", async (page) => {
  await visit(page);
  const frame = await settledHeadline(page);
  await button(frame, "Replay").press("Enter");
  await page.waitForFunction((id) => {
    const last = document.querySelector(`[data-preview-item="${id}"] h1 > span[aria-hidden]:last-child`);
    return last && Number(getComputedStyle(last).opacity) < 0.9;
  }, blur);
});

check("E16 keyboard Run live and Show loop retain focus", async (page) => {
  await visit(page);
  const frame = await show(page, aurora);
  await playing(page);
  await button(frame, "Run live").press("Enter");
  await frame.locator("canvas").waitFor();
  await expectFocus(button(frame, "Show loop"));
  await page.keyboard.press("Space");
  await playing(page);
  await expectFocus(button(frame, "Run live"));
});

check("E17 card and drawer actions announce their target", async (page) => {
  await visit(page);
  const targets = [[blur, "Text effect"], [aurora, "Hero dithering"], ["UI-01-002", "Text loop"]];
  for (const [id, name] of targets) {
    const item = card(page, id);
    await item.getByRole("link", { name: `Open ${name}`, exact: true }).waitFor();
    await button(item, `Copy ID ${name}`).waitFor();
    await button(item, `Add to cart ${name}`).click();
    await button(item, `Remove ${name}`).waitFor();
  }
  await cart(page, targets.length).click();
  for (const [, name] of targets) await button(drawer(page), `Remove ${name}`).waitFor();
});

check("E17 Marquee exposes one copy of each review to assistive technology", async (page) => {
  await visit(page, "?q=Marquee");
  const frame = await show(page, marquee);
  const figures = frame.getByRole("figure");
  await figures.first().waitFor();
  const reviews = await figures.allTextContents();
  assert.equal(reviews.length, 4);
  assert.equal(new Set(reviews).size, 4);
});

check("S2 off-screen cards display their own loaded poster, not placeholder text", async (page) => {
  await visit(page);
  const text = await show(page, blur);
  await text.locator("h1").waitFor();
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expectPoster(text, blur);
  assert.doesNotMatch(await text.innerText(), /rests off screen/i);
}, phone);

check("S5 cards and facts name the kit", async (page) => {
  await visit(page);
  await card(page, aurora).getByText(/Cult UI/).waitFor();
  await visit(page, `/${aurora.toLowerCase()}`);
  assert.equal(await page.locator("dt").filter({ hasText: /^Kit$/ }).locator("+ dd").innerText(), "Cult UI");
});

check("S6 cards, weight filter and facts describe WebGL in plain words", async (page) => {
  await visit(page);
  const chip = await card(page, aurora).locator(".badge").innerText();
  assert.match(chip, /3D|heavy/i);
  assert.doesNotMatch(chip, /webgl/i);
  const option = page.getByRole("combobox", { name: "Weight" }).locator('option[value="webgl"]');
  assert.equal((await option.textContent()).replace(/\s*\(\d+\)$/, ""), chip);
  await visit(page, `/${aurora.toLowerCase()}`);
  assert.equal(await page.locator("dt").filter({ hasText: /^Weight$/ }).locator("+ dd").innerText(), chip);
});

async function runCheck(browser, { run, options }) {
  const page = await browser.newPage({ viewport: desktop, ...options });
  try {
    page.setDefaultTimeout(5000);
    page.setDefaultNavigationTimeout(15000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch({ headless: true });
let failures = 0;
try {
  for (const test of checks) {
    try {
      await runCheck(browser, test);
      console.log(`PASS ${test.name}`);
    } catch (error) {
      failures++;
      const reason = stripVTControlCharacters(error.message ?? String(error)).replace(/\s+/g, " ").slice(0, 350);
      console.error(`FAIL ${test.name}: ${reason}`);
    }
  }
} finally {
  await browser.close();
}
if (failures) process.exitCode = 1;
