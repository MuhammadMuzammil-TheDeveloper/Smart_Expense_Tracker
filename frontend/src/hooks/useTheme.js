import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'smart-expense-tracker.theme';

// The theme lives on <html data-theme>, first set by the script in index.html.
// All theme buttons read it from there, so they always agree.
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getTheme = () => document.documentElement.dataset.theme;

const toggleTheme = () => {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem(STORAGE_KEY, next);
  listeners.forEach((listener) => listener());
};

export const useTheme = () => ({ theme: useSyncExternalStore(subscribe, getTheme), toggleTheme });
