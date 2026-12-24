import { useSyncExternalStore } from 'react';

const getQuery = () => window.matchMedia?.('(prefers-reduced-motion: reduce)');

const subscribe = (listener) => {
  const query = getQuery();
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
};

// Animations made with CSS respect this setting in index.css. This is for those made in JavaScript.
// Without the information (in tests), nothing moves.
const getSnapshot = () => getQuery()?.matches ?? true;

export const usePrefersReducedMotion = () => useSyncExternalStore(subscribe, getSnapshot);
