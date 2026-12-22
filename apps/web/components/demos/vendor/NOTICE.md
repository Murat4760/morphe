# Vendored components

Files here are copied from the output of each kit's documented install command. Their text is not edited, except for import paths (listed at the end). Each licence belongs to its project.

| File | Kit | Project | Where it came from | Licence | Copyright line |
| --- | --- | --- | --- | --- | --- |
| `motion-primitives/text-effect.tsx` | Motion Primitives | https://motion-primitives.com | `npx motion-primitives@latest add text-effect` | MIT | Copyright (c) 2024 ibelick |
| `kokonutui/ai-tool-approval.tsx` | Kokonut UI | https://kokonutui.com | `npx shadcn@latest add @kokonutui/ai-tool-approval` | MIT | Copyright (c) 2025 kokonutUI |
| `cult-ui/shift-card.tsx` | Cult UI | https://www.cult-ui.com | `npx shadcn@latest add @cult-ui/shift-card` | MIT | Copyright (c) 2023 Jordan-Gilliam |
| `magic-ui/globe.tsx` | Magic UI | https://magicui.design | `npx shadcn@latest add @magicui/globe` | MIT | Copyright (c) Magic UI |
| `bklit-ui/charts/**` (65 files: the import closure of `line-chart.tsx`, `grid.tsx`, `x-axis.tsx` and `tooltip/chart-tooltip.tsx`) and `bklit-ui/shimmering-text.tsx` | Bklit UI | https://bklit.com | `npx shadcn@latest add @bklit/line-chart` | MIT | Copyright (c) 2026 uixmat |
| `vengeance-ui/animated-rays.tsx` | VengeanceUI | https://www.vengenceui.com | `npx shadcn@latest add @vengeanceui/animated-rays` | MIT | Copyright (c) 2025-2026 Ashutoshx7 |
| `watermelon-platform/card-split-accordian.tsx` | Watermelon UI | https://ui.watermelon.sh | `npx shadcn@latest add https://registry.watermelon.sh/r/card-split-accordian.json` | MIT | Copyright (c) 2026 Watermelon Platform Contributors |
| `loading-ui/ring.tsx` | Loading UI | https://loading-ui.com | `npx shadcn@latest add @loading-ui/ring` | MIT | Copyright (c) 2026 Bartosz Zagrodzki |
| `obsidian-ui/hover-img.tsx`, `obsidian-ui/hover-img.css` | ObsidianUI | https://obsidianui.dev | `npx shadcn@latest add https://www.obsidianui.dev/r/hover-img.json` | MIT | Copyright (c) 2026 ObsidianUI |
| `animata/counter.tsx` | Animata | https://animata.design | No install command. Copied from https://github.com/codse/animata, path `animata/text/counter.tsx` | MIT | Copyright (c) Animata |
| `componentry/magnetic-dock.tsx` | Componentry | https://componentry.dev | `npx shadcn@latest add @componentry/magnetic-dock` (the bundled `magnetic-dock-icons.ts` is not copied) | MIT | Copyright (c) 2026 Harsh Jadhav |
| `dithercn/dither/**` (13 files from `lib/dither/`) | dithercn | https://dithercn.dev | `npx shadcn@latest add https://dithercn.dev/r/dithercn-skill.json` (the skill folders it also writes are not copied) | MIT | Copyright (c) 2026 Leo |
| `public/demo/alloy.min.css` | Alloy CSS | https://alloyhtml.com | `npm install @alloyhtml/css` (version 1.1.0), copied by `npm run demo-assets` from `dist/alloy.min.css` | MIT | Copyright (c) 2018-2026 Fandy Pradana |


The Anime.js, driver.js, thinking-orbs and signoff-ui demos are original code in `components/demos/` that call the published npm packages (MIT: Anime.js, driver.js, thinking-orbs by Jakub Antalik, signoff-ui by Diogo Esteves).

## Changes to vendored files

Import paths only:

- `obsidian-ui/hover-img.tsx`: the CSS import `@/components/block/hover-img.css` became `@/components/demos/vendor/obsidian-ui/hover-img.css`.
- `dithercn/dither/*`: `@/lib/dither/...` became `@/components/demos/vendor/dithercn/dither/...`.

No other change. The Bklit chart files needed no `@ts-nocheck`.

## Styling and settings added around the components

None of this is in the vendored files. It sits in the demo wrappers in `components/demos/`.

- VengeanceUI, Animated Rays: the install adds one file, but that file needs a keyframe animation (`aurora-smooth-bg`, on the class `animate-aurora-bg`) and the variable `--stripe-color`. Both are defined in the kit's own `src/app/globals.css`, which the install does not add. `AnimatedRaysDemo.css` carries those few lines, taken from that file (same project, same MIT licence), and keeps the animation paused until Play is pressed.
- ObsidianUI, Hover Image: `HoverImgDemo.css` sets the component's colour variables to this site's colours. It also keeps the image preview visible on screens up to 768px wide, where the kit hides it.
- Bklit UI, Line Chart: the chart's colour variables are set on the demo wrapper, and four colour names are mapped in `app/globals.css`.
- signoff-ui, Diff Review: the kit's colour variables are set to this site's colours on the demo wrapper.
- dithercn: the `--dither-*` variables are set on the demo wrapper.
- Alloy CSS: `public/demo/alloy.min.css` is unchanged. When the demo loads, the selectors `:root`, `html` and `body` are rewritten to `:host` so they apply inside the shadow root, and the brand colour and font variables are set on the host.
- Cult UI, Shift Card: `initial={false}` is passed so it does not animate on load.
- Magic UI, Globe: the canvas is created with `preserveDrawingBuffer` so a still frame can be shown when paused.
