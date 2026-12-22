/* Lazy equivalent of the generated upstream all.js: glyph data is drawn only when a name is first read. */
import { DEFS, drawIcon } from './engine.js';

const cache = new Map();
const target = {};

export const icons = new Proxy(target, {
  has: (_, key) => typeof key === 'string' && key in DEFS,
  get: (_, key) => {
    if (typeof key !== 'string' || !(key in DEFS)) return undefined;
    if (!cache.has(key)) cache.set(key, drawIcon(key));
    return cache.get(key);
  },
  ownKeys: () => Reflect.ownKeys(DEFS),
  getOwnPropertyDescriptor: (_, key) => key in DEFS ? { enumerable: true, configurable: true } : undefined,
});
