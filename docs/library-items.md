# Adding a library item

Find your ID in `catalog/library-manifest.json`. Use the **lower-case ID** for
the folder (`apps/web/library/items/ui-01-001/`), the **original ID** in JSON
(`UI-01-001`). Keep upstream clones read-only. Change only your item folders
and recorded assets, not shared files, package files or the generated index.

## What goes in the folder

- `component.tsx` and runtime helpers: copy upstream for Vite and Next.js. Only adjust imports, add `"use client"`, fix types, remove Next-only imports or fix bugs. Record each edit in `changes`. Never display, link or serve source files.
- `demo.tsx`: `export default function Demo()` with no required props. Import the local component. Invent restaurant content; no personal or client work.
- `item.json`: one valid JSON object with exactly these 15 top-level keys. See [Text effect](../apps/web/library/items/ui-01-001/item.json) for an example.

| Fields | Required values |
| --- | --- |
| `id`, `n`, `name`, `kit`, `category` | Copy exactly from the manifest. `id` is a nonempty string, `n` an integer from 1 to 2047. Both are unique and permanent. Do not copy `upstream` or add keys. |
| `slots` | Nonempty array, primary slot first (the cart groups by it). Use `hero`, `menu`, `gallery`, `reviews`, `booking`, `location`, `nav`, `footer`, `button`, `background`, `text`, `wrapper`. |
| `trigger`, `weight`, `heroEffect` | Trigger: `loop`, `load`, `scroll`, `hover` or `click`. Weight: `light`, `medium` or `webgl`. Use boolean `true` for an effect that dominates the page, `false` otherwise. |
| `deps` | Map npm names to nonempty, valid semver range strings; `{}` if none. Match `apps/web/package.json` dependencies or devDependencies **exactly**, including `^` or `~`. Omit `react` and `react-dom`. Report missing packages or conflicting ranges. |
| `files` | Nonempty array of nonempty strings. List `component.tsx` and every helper, stylesheet and asset, recursively. Exclude `demo.tsx` and `item.json`. Use normalized relative paths like `parts/row.tsx`: no absolute paths, drive prefixes, backslashes, NUL, `./`, `..` or doubled separators. |
| `source`, `licence` | From the kit in `catalog/kits.json`, copy `repo` to `source.repo` and `license.label` to `licence` verbatim, including any Commons Clause. Set `source.path` to the upstream file path and `source.commit` to the full **40-character lower-case hex SHA** of the revision copied (`git rev-parse HEAD` in the kit clone). All three source fields are required. Original items differ: see [Original items](#original-items). |
| `goodFor`, `changes` | One nonblank sentence about where to use it. `changes` is an array of strings, `[]` only for an unchanged copy. |

## Files and imports

The Morphe resolver copies only `files`. The list must match the folder exactly,
except for the demo, metadata and ignored OS files (`.DS_Store`, `Thumbs.db`,
`desktop.ini`, case-insensitive). Every helper must be reachable through imports
from `component.tsx`. **Component files import their own CSS**, e.g. `import "./marquee.css"`.
A demo-only import leaves the resolved component unstyled.

- The check scans the demo and listed `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs` and `.css` files. Use quoted string literals for imports, re-exports, `import()` and `require()`, not variables or template literals. CSS `@import` and `url()` count too.
- Start local paths with `./`. They must resolve inside the item folder. The validator ignores query strings and fragments for lookup and accepts extensionless modules, directory indexes and JS paths pointing to TypeScript.
- The only shared alias is `@/lib/utils`. Declare every other npm import in `deps`, including demo imports, by package root (`motion/react` means `motion`; keep scopes). React and React DOM are implicit. No `next`, `next/*`, `node:`, HTTP(S) or absolute imports. Only CSS `url()` may use an absolute `/library/` path. The scan skips `data:` and `blob:` references.
- CSS must use longhands: `animation-name`, `animation-duration`, `animation-timing-function`, `animation-iteration-count`. The `animation:` shorthand resets pause and direction, breaking hover and reverse utilities.

## Make the demo work in a card

Fill the 4:3 parent (`h-full w-full`). Use existing colours and fonts. Fit all
text, including the longest word, at **280px wide** on a wide desktop. Size by
container, not window: no `sm:`, `md:`, viewport media breakpoints or `innerWidth`.
Keep overlays inside the frame. Use only `/library/samples/01.webp` through
`12.webp` for photos. Include alt text, e.g. `alt="Baked fish with lemon and tomato"`
for `02.webp`; use `alt=""` for decoration.

Play on mount without waiting for input. Drive scroll effects with local progress
or an inner scroller. Demonstrate hover/click through props when possible;
otherwise show a useful resting state. Respect `prefers-reduced-motion`: render
a readable still, stop automatic movement and allow the preview's explicit Play.
Clean up timers, listeners, animation frames and GPU resources on unmount.

For `webgl`, use the real canvas, not a second probe. If context creation,
shader compilation or linking fails in an effect, set an error state and
**throw during render** so the preview boundary can offer Show loop. A silent
return leaves a blank canvas. See [Hero dithering](../apps/web/library/items/ui-10-001/component.tsx).

## Original items

Kit `ORIG-01`, Morphe originals, holds forms we write ourselves, MIT with Morphe as the copyright holder. They are allowed
only where no licence-clean kit fills a gap, and they stay at or below 20% of the library and never above 75 forms. A
test fails past that.

- Write every line here. Never copy, port or paraphrase code from a kit, repo, tutorial or site.
- `source` is `{ "kind": "original", "inspiredBy": [...] }` with no `repo`, `commit` or `path`. The Morphe commit that adds the folder is the record. Copy `inspiredBy` from the manifest row: names of public ideas or techniques, such as `WAI-ARIA tabs pattern` or `WebVTT cues`. Never a venue, a client or code you copied.
- `licence` is `MIT` and `changes` is `[]`.
- The manifest row has `upstream: ""`, the `inspiredBy` list and a one-line spec in `note`.
- The demo rules above apply in full: invented content with no venue or client names, no network requests, photos only from `/library/samples/`, and every word fitting at **280px**.
- Each queue entry states a reduced-motion plan. Build it: a readable still, no automatic movement, and the preview's Play still works.

`check` rejects an original source on any other kit, an upstream source on `ORIG-01`, and an empty or blank
`inspiredBy`. The resolver writes "Morphe original, inspired by ..." and the ORIG-01 licence into `THIRD-PARTY.md`.

## Verify from `apps/web`

Replace the example ID and port with yours. Run `npm ci` once in a fresh clone.

```sh
node scripts/library.mjs check UI-01-001
node scripts/library.mjs deps
node scripts/library.mjs build
npm run typecheck
npm run lint
npm test
npm run build
npm start -- -p 4103 -H 127.0.0.1
```

In another terminal, with the production server running:

```sh
node scripts/record-loops.mjs http://127.0.0.1:4103 UI-01-001
node scripts/library-qa.mjs http://127.0.0.1:4103
```

`check` accepts multiple IDs (case-insensitive), rejects missing IDs and checks
all folders when called without arguments. `deps` validates all items and fails
on missing packages or conflicting ranges. Dev, typecheck and production builds
regenerate `library/index.generated.ts`.

## Common mistakes

- An unfinished folder may go unnoticed: `build` warns and skips missing `item.json`; `check` fails it. Remove unused registry examples from your file set.
- Omitting IDs records the entire library. Check your 640x480 frame at `/library/frame/ui-01-001` and the poster in `public/library/loops/`. A four-second muted WebGL loop should start on the effect, not loading text.
- A good poster can hide clipped text or a broken live demo. Open the grid and detail page at phone width and test reduced motion, keyboard controls and Run live.

## Keep the bottom strip clear

The card puts Pause, Replay, Play or Run live over the bottom 56px of the preview. Keep text, faces of cards and controls of the component above that strip.

## Before you finish an item

Run `node scripts/vite-check.mjs <id>` from `apps/web`. It installs the item into a fresh Vite project and fails if anything is missing.
