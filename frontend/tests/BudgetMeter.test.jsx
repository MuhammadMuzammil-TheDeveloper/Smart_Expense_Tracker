import { render, screen } from '@testing-library/react';
import BudgetMeter from '../src/components/BudgetMeter.jsx';

// The alerts of the project start at exactly 80% and 100%.
test.each([
  [799.99, /Within budget/],
  [800, /80% used, Rs\s200 left/],
  [999.99, /99% used/],
  [1000, /Limit reached/],
  [1250.5, /Rs\s250\.50 over the limit/],
])('spending %s of 1000', (spent, text) => {
  render(<BudgetMeter label="Food" spent={spent} limit={1000} />);
  expect(screen.getByText(text)).toBeInTheDocument();
  expect(screen.getByRole('meter', { name: 'Food' })).toHaveAttribute('aria-valuemax', '1000');
});
