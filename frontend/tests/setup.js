import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

// The simulated browser has no modal dialogs yet.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
