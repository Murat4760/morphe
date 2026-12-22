---
name: morphe
description: >-
  Resolve and place selected Morphe components in a React site. Use when the
  user pastes an MO- code, a "Morphe master ID" line, copied Morphe cart text
  or a list of Morphe item IDs, even if they do not name this skill.
---

# Morphe component resolver

## Resolve

Use the Morphe repository. In a checkout, the root is two directories above `skill/morphe/SKILL.md`. For an installed copy of the skill, locate the checkout containing `tools/morphe.mjs` and `apps/web/library/items/`. If it is unavailable, ask for the checkout path or access.

Run from that root. Replace the example code with the user's code, item IDs or entire copied cart as literal input. Use an **absolute `--out` path inside the target project**. A relative path writes into the Morphe checkout.

```sh
node tools/morphe.mjs resolve 'MO-040G04000000000000000453' --out 'C:/work/client-site/src/morphe'
```

If the code and list disagree, ask for a fresh copy of the cart. Do not guess IDs or overwrite existing project edits. Keep the generated `THIRD-PARTY.md` with the components, including the licence texts, source and change notices.

## Wire the imports

- Import from each `<ID>/component` using its named or default export. Keep its helper files and CSS imports together. Include the output folder in the project's Tailwind sources.
- When the resolver supplies `lib/utils.ts`, the components expect `cn` from `@/lib/utils`. Reuse a compatible project helper. Otherwise copy the supplied file to `lib/utils.ts` under the project's `@` root (usually `src/lib/utils.ts`). It needs `clsx` and `tailwind-merge`, listed in the top-level `deps` of `morphe.json`.
- If there is no alias, map `@/*` to `./src/*` in `compilerOptions.paths` in the app's TypeScript config. Next.js reads this mapping. In Vite also set `resolve.alias` to `{ "@": fileURLToPath(new URL("./src", import.meta.url)) }` in `vite.config.ts`, importing `fileURLToPath` from `node:url`. Use the same root in both places.

## Place

1. Read the target project first: its framework, tokens, fonts, section order and existing utilities.
2. Map each item to at most one section by its first slot. Hero, background and wrapper items shape sections; button, text and nav items usually enhance an existing section.
3. Keep only one hero effect on a page. If the cart has more than one, choose the strongest and say which others were left out and why.
4. Install the top-level `deps` from `morphe.json` with the target project's package manager, keeping the project's React version. If a package does not support that React version, leave the item out and say why.
5. Restyle every component to the project's colours, fonts, spacing and image rules. Do not keep the demo copy or the Morphe sample images unless the project asks for them.
6. Preserve keyboard use, sufficient contrast and reduced motion. Looping WebGL or heavy canvas work needs a static reduced-motion state.
7. Do not republish the components as a component library. They may be used inside the finished site according to their licences.
8. Build the target project and check the placed components, including their motion and reduced-motion states. Report the final section mapping and every item left out, with the reason.
