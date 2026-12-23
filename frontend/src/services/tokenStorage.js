const KEY = 'smart-expense-tracker.token';

// Keeps the login token across page reloads.
export const tokenStorage = {
  get: () => localStorage.getItem(KEY),
  set: (token) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
};
