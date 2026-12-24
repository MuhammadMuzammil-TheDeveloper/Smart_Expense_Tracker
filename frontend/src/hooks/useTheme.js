import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const STORAGE_KEY = 'smart-expense-tracker.theme';

// The theme lives on <html data-theme>, first set by the script in index.html.
// All theme buttons read it from there, so they always agree.
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getTheme = () => document.documentElement.dataset.theme;

const applyNextTheme = () => {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem(STORAGE_KEY, next);
  // The icon of the button must have changed before the browser takes its picture of the page.
  flushSync(() => listeners.forEach((listener) => listener()));
};

// The new theme spreads out from the pressed button. Older browsers change it at once.
const toggleTheme = async (event) => {
  if (!document.startViewTransition) {
    applyNextTheme();
    return;
  }

  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const { style, dataset } = document.documentElement;
  style.setProperty('--reveal-x', `${left + width / 2}px`);
  style.setProperty('--reveal-y', `${top + height / 2}px`);
  dataset.themeChange = '';
  try {
    await document.startViewTransition(applyNextTheme).finished;
  } finally {
    delete dataset.themeChange;
  }
};

export const useTheme = () => ({ theme: useSyncExternalStore(subscribe, getTheme), toggleTheme });
