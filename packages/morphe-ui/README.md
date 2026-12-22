# morphe-ui

Copy [Morphe](https://github.com/Murat4760/morphe) UI components into your project with one command. There is no install and no account: `npx` downloads this small package from the Morphe docs site, and the CLI reads the components you ask for straight from the public Morphe repository, then writes their licence notices next to them.

Needs Node.js 20 or later. Run these inside your own project (they work the same in PowerShell, cmd, macOS and Linux shells):

```sh
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz list marquee
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz info UI-11-018
npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz add UI-11-018
```

`list` searches the 409 components, `info` shows what one needs and where it came from, and `add` copies it into `./morphe`. In the rest of this page, `morphe-ui` stands for `npx https://murat4760.github.io/morphe/downloads/morphe-ui.tgz`.

> It is not on the npm registry. An npm release (`npx morphe-ui`) may come later; until then use the URL above. A pinned copy of each version is at `https://murat4760.github.io/morphe/downloads/morphe-ui-0.1.0.tgz`.

## Commands

| Command | What it does |
| --- | --- |
| `morphe-ui list [search]` | Lists components. Every search word must match the ID, name, kit or category |
| `morphe-ui info <ID>` | Shows slots, trigger, weight, npm packages, files, licence, source and changes |
| `morphe-ui add <ID ...>` | Copies one or more components |
| `morphe-ui add <MO-code>` | Copies the components in a master ID from the Morphe cart |
| `morphe-ui add "<cart text>"` | Same, from the whole text the cart copies. The code and the list must agree |

Options: `--dir <path>` (default `./morphe`), `--force`, `--ref <tag|branch|commit>`, `--json` (list and info), `--help`, `--version`.

## What `add` writes

```
morphe/
  UI-11-018/component.tsx, marquee.css
  lib/utils.ts        the cn() helper the components import as @/lib/utils
  morphe.json         item details and the npm packages to install
  THIRD-PARTY.md      licence texts, sources and changes. Keep it with the components.
```

It then prints the `npm install ...` line for the packages the components need. It does not run it.

- It never overwrites an existing item without `--force`, and writes nothing at all if any download fails.
- Adding more later keeps the earlier items in `morphe.json` and `THIRD-PARTY.md`.
- An existing `lib/utils.ts` is left alone unless you pass `--force`.
- In your project, make `@/lib/utils` point at `morphe/lib/utils.ts` (or your own `cn`), and add the folder to your Tailwind sources.

## Which version of the library you get

Each release reads from a pinned commit of the repository, so it keeps working and gives the same files every time. Use `--ref main` (or set `MORPHE_REF`) for the newest components.

## Updating the download (maintainers)

The files in `docs/downloads/` are built from this folder. After changing the CLI, run from the repository root:

```sh
node packages/morphe-ui/scripts/pack-to-docs.mjs
```

then commit `docs/downloads/` and push. GitHub Pages serves them within a minute or so. `npx` caches by URL, so people who already ran it can add `--prefer-online` to get the newest copy.

## Licences

`morphe-ui` is MIT. The components it copies keep their own licences, listed in `THIRD-PARTY.md` and in the repository's [NOTICE.md](https://github.com/Murat4760/morphe/blob/main/NOTICE.md). Kits with a Commons Clause are not included.

Docs: https://murat4760.github.io/morphe/ · Source: https://github.com/Murat4760/morphe
