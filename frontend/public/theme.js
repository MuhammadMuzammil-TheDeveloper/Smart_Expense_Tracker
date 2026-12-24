// Set the theme before the first paint, so dark mode does not flash white.
const savedTheme = localStorage.getItem('smart-expense-tracker.theme');
const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = savedTheme ?? (prefersDark ? 'dark' : 'light');
