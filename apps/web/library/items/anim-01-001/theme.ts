// Theme resolution: explicit prop → ancestor data-theme/.dark|.light
// class (watched live) → prefers-color-scheme (subscribed live).
// SSR-safe: everything runs in effects; the pre-mount fallback is dark.

import type { RefObject } from 'react';
import { useCallback, useSyncExternalStore } from 'react';
import type { OrbTheme } from './types';

function ancestorTheme(el: Element | null): boolean | null {
  let node: Element | null = el;
  while (node) {
    const attr = node.getAttribute('data-theme');
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    if (node.classList.contains('dark')) return true;
    if (node.classList.contains('light')) return false;
    node = node.parentElement;
  }
  return null;
}

function systemDark(): boolean {
  return typeof matchMedia === 'undefined' || matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Resolve the effective dark/light substrate for a mounted element. */
export function useResolvedDark(theme: OrbTheme, hostRef: RefObject<Element | null>): boolean {
  const getSnapshot = useCallback(() => {
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return ancestorTheme(hostRef.current) ?? systemDark();
  }, [theme, hostRef]);

  const subscribe = useCallback((onChange: () => void) => {
    if (theme !== 'auto') return () => {};
    const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
    mq?.addEventListener('change', onChange);
    let mo: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mo = new MutationObserver(onChange);
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
        subtree: true
      });
    }
    return () => {
      mq?.removeEventListener('change', onChange);
      mo?.disconnect();
    };
  }, [theme]);

  return useSyncExternalStore(subscribe, getSnapshot, () => theme === 'dark');
}

/** Live `prefers-reduced-motion` — reduced users get a static frame. */
export function useReducedMotion(hostRef?: RefObject<Element | null>): boolean {
  const getSnapshot = useCallback(
    () =>
      typeof matchMedia !== 'undefined' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !hostRef?.current?.closest('[data-preview-item]'),
    [hostRef]
  );
  const subscribe = useCallback((onChange: () => void) => {
    if (typeof matchMedia === 'undefined') return () => {};
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
