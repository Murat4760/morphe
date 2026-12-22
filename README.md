# Morphe

Morphe is an open source library of interface components for restaurant and small-business demo sites. Browse the components running in their own frames, pick the ones you want, and copy one **master ID** that an agent or the bundled resolver turns into placed code. The name is Greek for "form" or "shape": every component is a form with a permanent number.

**Docs: https://murat4760.github.io/morphe/**

409 components from 27 kits, each with its upstream licence and a record of where it came from and what was changed.

## Run it

Needs Node.js 20 or later.

```sh
cd apps/web
npm ci
npm run dev        # http://localhost:3000
```

Other scripts, all run from `apps/web`:

| Command | What it does |
| --- | --- |
| `node scripts/library.mjs check` | Validates every item folder against the manifest, kits and licences |
| `npm run typecheck` | Rebuilds the library index, then runs `tsc` |
| `npm run lint` | ESLint |
| `npm test` | Unit and contract tests |
| `npm run build` then `npm start` | Production build and server |
| `node scripts/library-qa.mjs http://localhost:3000` | Browser QA against a running `next start` (needs Playwright's Chromium: `npx playwright install chromium`) |

## How items, IDs and the cart work

- **Item** - a folder in `apps/web/library/items/<id>/` with `component.tsx`, `demo.tsx` and `item.json`. `item.json` holds the category, slots, trigger, weight, npm dependencies, upstream source (repo, commit, path), licence and a list of every change made to the copy.
- **ID** - every item has a unique ID such as `UI-01-001` (kit `UI-01`, item 1) and a permanent number `n`, both recorded in `catalog/library-manifest.json`. IDs and numbers are never reused. Numbers have gaps where a form is not part of this repository.
- **Cart** - on `/library`, add items to the cart. The cart copies text that starts with a master ID, for example `Morphe master ID: MO-...`, followed by one line per item.
- **Master ID** - the `MO-` code packs the chosen item numbers into one short string with a checksum (`apps/web/lib/master-code.mjs`). The item list under it is a cross-check: the resolver refuses a code and list that disagree.
- **Resolver** - `tools/morphe.mjs` turns a master ID, pasted cart text or plain IDs into files:

  ```sh
  node tools/morphe.mjs resolve 'MO-...' --out /absolute/path/to/your-site/src/morphe
  ```

  It copies the components, writes `morphe.json` (dependencies) and `THIRD-PARTY.md` (licence texts, sources and change notices). Keep `THIRD-PARTY.md` with the components. `skill/morphe/SKILL.md` is an agent skill that wraps this flow.

## Use it without cloning

A small command copies components into your project straight from this repository. It needs Node.js 20 or later, no install and no account:

```sh
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz list marquee
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz info UI-11-018
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz add UI-01-001 UI-11-018 --dir src/morphe
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz add MO-...        # a master ID from the cart
```

It is not on the npm registry; an npm release may come later. See [packages/morphe-ui](packages/morphe-ui/README.md).

## Layout

- `apps/web` - the site (Next.js, Tailwind): library browser, cart, kit pages, resolver code shared with tests
- `apps/web/library/items` - the components
- `catalog/` - `kits.json` and `kits.md` (kit facts and verdicts), `library-manifest.json` (IDs and numbers), `licences/` (licence text per kit), `references.json`
- `tools/morphe.mjs` - the resolver
- `skill/morphe` - the agent skill
- `packages/morphe-ui` - the `morphe-ui` command, hosted as a download on the docs site (not on npm)
- `docs/library-items.md` - the rules for adding an item

## Contributing

Read `docs/library-items.md` first. In short:

1. Only add code under an MIT, ISC, Apache-2.0 or CC0 licence, or write the component yourself (kit `ORIG-01`). Do not add code under Commons Clause, source-available or unclear terms.
2. Copy upstream code as it is, changing only imports, `"use client"`, types and bug fixes. Record each change in `item.json`.
3. Add the kit's licence text to `catalog/licences/` and a row to `catalog/kits.json` if the kit is new, and a row to `catalog/library-manifest.json` for each new item (append only; never change an existing `n` or `id`).
4. Run `node scripts/library.mjs check`, `npm run typecheck`, `npm run lint` and `npm test` from `apps/web`. Open a pull request.

## Licence

Morphe's own code is MIT, see [LICENSE](LICENSE). Components copied from other projects keep their licences. [NOTICE.md](NOTICE.md) lists every kit with its licence and commit, and notes the parts that need attribution (for example the Font Awesome Free icons used by UI-07-003 and UI-07-004 are CC BY 4.0).
