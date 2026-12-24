import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';

const ThemeToggle = ({ className = 'icon-button' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Use light mode' : 'Use dark mode'}
      className={className}
    >
      <Icon key={theme} aria-hidden="true" className="size-5" />
    </button>
  );
};

export default ThemeToggle;
