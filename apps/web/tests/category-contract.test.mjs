import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { formatNumberRanges, manifestGroups } from "../lib/catalog.ts";
import { groupedItems, warningsFor } from "../lib/cart-utils.mjs";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(testDir, "..");

test("manifest groups derive their order, counts and number ranges from the data", () => {
  const groups = manifestGroups();
  assert.deepEqual(groups.map((group) => group.category), [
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
  assert.deepEqual(Object.fromEntries(groups.map((group) => [group.category, group.planned])), {
    text: 41,
    background: 39,
    gallery: 45,
    menu: 52,
    nav: 48,
    proof: 40,
    booking: 48,
    status: 41,
    info: 50,
    "3d": 5,
  });

  for (const [category, ranges] of [
    ["text", [[12, 20], [192, 192], [227, 227], [235, 235], [274, 274], [291, 292], [300, 300], [312, 312], [316, 316], [337, 337], [339, 339], [343, 343], [347, 347], [351, 352], [366, 366], [382, 382], [396, 396], [408, 408], [416, 416], [421, 421], [425, 425], [428, 428], [431, 431], [436, 436], [442, 442], [450, 450], [462, 462], [474, 474], [486, 486], [497, 497], [509, 509]]],
    ["menu", [[69, 73], [76, 80], [155, 157], [176, 176], [179, 179], [182, 182], [185, 186], [191, 191], [193, 193], [201, 201], [207, 207], [212, 212], [215, 215], [223, 223], [239, 239], [271, 271], [276, 276], [280, 281], [287, 288], [290, 290], [298, 298], [302, 302], [305, 305], [317, 317], [319, 319], [328, 328], [349, 350], [368, 368], [395, 395], [402, 402], [414, 415], [417, 417], [430, 430], [454, 454], [472, 472], [488, 488], [505, 505]]],
    ["nav", [[92, 100], [158, 159], [184, 184], [189, 189], [197, 197], [213, 213], [219, 220], [263, 263], [269, 269], [273, 273], [278, 279], [285, 285], [289, 289], [297, 297], [301, 301], [303, 303], [309, 309], [314, 314], [323, 323], [325, 325], [330, 331], [334, 334], [336, 336], [344, 344], [362, 362], [365, 365], [373, 373], [377, 377], [379, 379], [381, 381], [387, 387], [390, 390], [427, 427], [433, 433], [438, 438], [467, 467]]],
    ["proof", [[101, 111], [116, 119], [161, 162], [204, 204], [224, 224], [240, 240], [284, 284], [308, 308], [315, 315], [322, 322], [324, 324], [348, 348], [444, 444], [447, 447], [453, 453], [458, 458], [463, 463], [469, 469], [475, 475], [480, 480], [485, 485], [492, 492], [496, 496], [501, 501], [506, 506], [512, 512]]],
    ["booking", [[121, 121], [123, 124], [129, 130], [132, 136], [174, 174], [188, 188], [194, 194], [200, 200], [209, 209], [216, 216], [226, 226], [230, 231], [234, 234], [242, 242], [246, 246], [251, 251], [258, 259], [304, 304], [306, 306], [326, 326], [342, 342], [353, 354], [360, 360], [363, 363], [376, 376], [380, 380], [401, 401], [411, 411], [419, 419], [432, 432], [437, 437], [448, 448], [457, 457], [466, 466], [477, 477], [483, 483], [493, 493], [502, 502], [511, 511]]],
    ["status", [[138, 142], [144, 144], [248, 248], [262, 262], [311, 311], [335, 335], [389, 389], [393, 393], [397, 397], [403, 403], [406, 406], [410, 410], [413, 413], [422, 422], [426, 426], [429, 429], [434, 435], [439, 440], [443, 443], [445, 445], [451, 451], [455, 455], [460, 460], [464, 464], [468, 468], [473, 473], [478, 478], [482, 482], [487, 487], [491, 491], [495, 495], [499, 499], [504, 504], [508, 508], [514, 514]]],
    ["info", [[146, 147], [149, 152], [154, 154], [175, 175], [177, 177], [187, 187], [190, 190], [195, 196], [199, 199], [202, 202], [206, 206], [211, 211], [214, 214], [233, 233], [237, 237], [250, 250], [254, 255], [261, 261], [267, 267], [282, 282], [294, 294], [321, 321], [327, 327], [332, 332], [356, 356], [367, 367], [370, 370], [375, 375], [385, 385], [446, 446], [452, 452], [456, 456], [461, 461], [465, 465], [471, 471], [476, 476], [479, 479], [484, 484], [489, 489], [494, 494], [498, 498], [503, 503], [507, 507], [513, 513]]],
    ["3d", [[163, 163], [167, 169], [183, 183]]],
  ]) {
    const group = groups.find((entry) => entry.category === category);
    assert.deepEqual(group.ranges, ranges, category);
    assert.equal(group.contiguous, ranges.length === 1, category);
  }
  assert.equal(formatNumberRanges(groups.find((group) => group.category === "menu").ranges), "69–73, 76–80, 155–157, 176, 179, 182, 185–186, 191, 193, 201, 207, 212, 215, 223, 239, 271, 276, 280–281, 287–288, 290, 298, 302, 305, 317, 319, 328, 349–350, 368, 395, 402, 414–415, 417, 430, 454, 472, 488, 505");
  assert.equal(formatNumberRanges(groups.find((group) => group.category === "booking").ranges), "121, 123–124, 129–130, 132–136, 174, 188, 194, 200, 209, 216, 226, 230–231, 234, 242, 246, 251, 258–259, 304, 306, 326, 342, 353–354, 360, 363, 376, 380, 401, 411, 419, 432, 437, 448, 457, 466, 477, 483, 493, 502, 511");
});

function cartItem(id, n, category, slots, overrides = {}) {
  return {
    id,
    n,
    name: id,
    kit: id.slice(0, id.lastIndexOf("-")),
    category,
    slots,
    trigger: "load",
    weight: "light",
    heroEffect: false,
    deps: {},
    files: ["component.tsx"],
    source: { repo: "repo", commit: "commit", path: "path" },
    licence: "licence",
    goodFor: "test",
    changes: [],
    ...overrides,
  };
}

test("cart slot grouping uses primary slots independently of the new categories", () => {
  const rows = groupedItems([
    cartItem("UI-06-002", 163, "3d", ["gallery"]),
    cartItem("UI-13-001", 121, "booking", ["booking"]),
    cartItem("UI-03-012", 138, "status", ["button"]),
    cartItem("UI-07-003", 146, "info", ["footer"]),
  ]);
  assert.deepEqual(rows.map(([slot, items]) => [slot, items.map((item) => item.id)]), [
    ["gallery", ["UI-06-002"]],
    ["booking", ["UI-13-001"]],
    ["footer", ["UI-07-003"]],
    ["button", ["UI-03-012"]],
  ]);
});

test("cart slot grouping keeps unknown future slots in a deterministic order", () => {
  const rows = groupedItems([
    cartItem("UI-13-001", 121, "booking", ["zip"]),
    cartItem("UI-03-012", 138, "status", ["alpha"]),
  ]);
  assert.deepEqual(rows.map(([slot]) => slot), ["alpha", "zip"]);
});

test("cart warnings use item properties across booking, status, info and 3d", () => {
  const warnings = warningsFor([
    cartItem("UI-13-001", 121, "booking", ["booking"], { heroEffect: true }),
    cartItem("UI-03-012", 138, "status", ["button"], { heroEffect: true }),
    cartItem("UI-07-003", 146, "info", ["footer"], { weight: "webgl" }),
    cartItem("UI-06-002", 163, "3d", ["gallery"], { weight: "webgl" }),
  ]);
  assert.deepEqual(warnings, [
    "More than one item is a hero effect. Keep one per page.",
    "More than one item uses WebGL. Check phones carefully.",
    "More than three kits are mixed. Restyle them into one system.",
  ]);
});

test("home and about do not hard-code the old library shape", () => {
  for (const file of ["app/page.tsx", "app/about/page.tsx"]) {
    const source = fs.readFileSync(path.join(webRoot, file), "utf8");
    assert.doesNotMatch(source, /\b120\b|six groups of twenty|Row of six forms/i, file);
  }
});
