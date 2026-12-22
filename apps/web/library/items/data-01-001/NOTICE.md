# Notice

This item combines the two upstream sources named in the approved icon shortlist.

## Menuella food safety data

- Repository: https://github.com/menuella/food-safety
- Commit: `8ddc98b1ab59f383cd000b0bcf09fe873a6f314c`
- Copied data: `data/allergens.json`, `data/bundles/en.json`, `data/bundles/tr.json`, `data/bundles/ru.json`
- Licence: MIT License, copyright (c) 2026 Nuh Kayran

The JSON values are embedded unchanged in `data.ts`. TypeScript syntax around them is the only format change.

## Erudus allergen artwork

- Repository: https://github.com/Erudus/erudus-icons
- Commit: `7e25e14a09b1aa0af4f85dc69ebfb03ff99480b7`
- Copied artwork: `src/svg/circle-cereal.svg`, `circle-crustaceans.svg`, `circle-eggs.svg`, `circle-fish.svg`, `circle-peanuts.svg`, `circle-soya.svg`, `circle-milk.svg`, `circle-nuts.svg`, `circle-celery.svg`, `circle-mustard.svg`, `circle-sesame.svg`, `circle-so2.svg`, `circle-lupin.svg`, `circle-molluscs.svg`
- Licence: The MIT License (MIT), copyright (c) 2016 Erudus Ltd

The path geometry and group transforms are embedded unchanged in `artwork.tsx`. XML declarations, Illustrator comments, root ids and non-rendering root attributes were not carried over; the root fill was changed to `currentColor` so the artwork inherits text colour.

The upstream README material is reference data, not legal advice. Venues must verify local allergen wording and their own ingredients.
