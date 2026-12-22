import fs from "node:fs";
import path from "node:path";

export const liveKits = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "..", "..", "..", "catalog", "kits.json"), "utf8"))
  .kits.filter((k) => k.demo === "live")
  .map((k) => k.id);

const play = (p) => p.getByRole("button", { name: "Play" });
const bay = (p) => p.locator("#demo").locator("xpath=..").locator(".shelf");

export const demos = {
  "UI-01": { control: play, act: (p) => play(p).click() },
  "UI-03": { control: (p) => p.getByRole("button", { name: /^allow|^approve/i }).first(), act: (p) => p.getByRole("button", { name: /^allow|^approve/i }).first().click() },
  "UI-05": {
    control: play,
    act: async (p) => {
      await play(p).click();
      await p.waitForTimeout(2500);
      const box = await bay(p).locator("figure").boundingBox();
      if (box) await p.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.45);
    },
  },
  "UI-06": { control: play, act: (p) => play(p).click() },
  "UI-07": { control: (p) => bay(p).getByText("What is a verdict?"), act: (p) => bay(p).getByText("What is a verdict?").click() },
  "ANIM-01": {
    control: play,
    act: async (p) => {
      await bay(p).getByLabel("State").selectOption("weaving");
      await play(p).click();
    },
  },
  "ANIM-03": { control: play, act: (p) => play(p).click() },
  "ENG-01": { control: play, act: (p) => play(p).click() },
  "ENG-02": { control: (p) => p.getByRole("button", { name: "Start tour" }), act: (p) => p.getByRole("button", { name: "Start tour" }).click() },
  "UI-10": { control: (p) => p.getByText("Shift card", { exact: true }), act: (p) => p.getByText("Shift card", { exact: true }).hover() },
  "UI-11": { control: play, act: (p) => play(p).click() },
  "UI-13": { control: (p) => bay(p).getByText("Shelf B"), act: (p) => bay(p).getByText("Shelf B").hover() },
  "UI-14": { control: play, act: (p) => play(p).click() },
  "UI-15": {
    control: (p) => bay(p).getByText("Move the pointer along the dock."),
    act: async (p) => {
      const dock = bay(p).locator("[class*=rounded-]").filter({ has: p.locator("svg") }).first();
      const box = await dock.boundingBox();
      if (box) {
        await p.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
        await p.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2, { steps: 8 });
      }
    },
  },
  "UI-16": { control: play, act: (p) => play(p).click() },
  "UI-17": {
    control: (p) => bay(p).getByRole("button", { name: /apply/i }).first(),
    act: async (p) => {
      const accept = bay(p).getByRole("button", { name: /accept/i }).first();
      if (await accept.count()) await accept.click();
      await bay(p).getByRole("button", { name: /apply/i }).first().click();
    },
  },
  "CSS-02": {
    control: (p) => p.getByRole("button", { name: "Open dialog" }),
    act: (p) => p.getByRole("button", { name: "Open dialog" }).click(),
  },
};
