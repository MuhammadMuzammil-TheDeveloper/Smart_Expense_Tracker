import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import AnimatedNumber from '../src/components/AnimatedNumber.jsx';
import AnalyticsPage from '../src/features/analytics/pages/AnalyticsPage.jsx';
import { AuthContext } from '../src/features/auth/context/AuthContext.js';
import GoalsPage from '../src/features/goals/pages/GoalsPage.jsx';
import TransactionsPage from '../src/features/transactions/pages/TransactionsPage.jsx';
import AppLayout from '../src/layouts/AppLayout.jsx';
import { apiClient } from '../src/services/apiClient.js';

const category = { id: 'c1', name: 'Food', type: 'expense', icon: 'utensils' };

// answers: { '/transactions': data } or an error to reject with
const mockApi = (answers) =>
  vi.spyOn(apiClient, 'get').mockImplementation(async (url) => {
    const answer = answers[url];
    if (answer?.status !== undefined) throw answer;
    return { data: answer };
  });

const open = (path, element) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={element} />
      </Routes>
    </MemoryRouter>
  );

const transactions = {
  transactions: [
    {
      id: 't1',
      type: 'expense',
      amount: 650.5,
      date: '2026-12-01',
      note: '<b>Lunch</b>',
      paymentMethod: 'cash',
      category,
    },
  ],
  summary: { income: 1000, expense: 650.5, balance: 349.5 },
  pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
};

test('transactions: unknown parameters of a link are not sent to the API', async () => {
  const get = mockApi({ '/transactions': transactions, '/categories': { categories: [category] } });
  open('/transactions?type=expense&fbclid=abc', <TransactionsPage />);

  expect(await screen.findByText('1 transaction')).toBeInTheDocument();
  expect(screen.getByText(/<b>Lunch<\/b>/)).toBeInTheDocument();
  expect(screen.getByText('65% of the income is spent')).toBeInTheDocument();
  const [, options] = get.mock.calls.find(([url]) => url === '/transactions');
  expect(options.params).toEqual({ type: 'expense' });
});

test('analytics: says when only the budgets could not be loaded', async () => {
  const month = { month: '2026-12', income: 0, expense: 100 };
  const answers = {
    '/analytics': {
      from: '2026-12',
      to: '2026-12',
      summary: { income: 0, expense: 100, balance: -100 },
      months: [month],
      categories: [{ ...category, amount: 100, percent: 100, count: 1 }],
    },
    '/budgets': { status: 500, message: 'Something went wrong', errors: [] },
  };
  mockApi(answers);
  open('/analytics', <AnalyticsPage />);
  expect(await screen.findByText('Top spending categories')).toBeInTheDocument();
  expect(await screen.findByRole('alert')).toHaveTextContent('Budgets could not be loaded');

  const today = new Date();
  const current = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  answers['/budgets'] = { month: current, budgets: [], summary: {} };
  await userEvent.click(screen.getByRole('button', { name: 'Load budgets again' }));
  expect(await screen.findByText(/No budgets for this month/)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('goals: adding the last amount reaches the goal', async () => {
  const goal = {
    id: 'g1',
    title: 'Laptop',
    targetAmount: 1000,
    savedAmount: 900,
    remaining: 100,
    percentSaved: 90,
    status: 'active',
    monthsLeft: 1,
    monthlySaving: 100,
    targetDate: '2099-01-01',
  };
  mockApi({
    '/goals': { goals: [goal], summary: { monthlySaving: 100, savedAmount: 900, remaining: 100 } },
  });
  vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { goal: { ...goal, status: 'reached' } } });
  open('/goals', <GoalsPage />);

  expect(await screen.findByRole('progressbar', { name: 'Laptop savings' })).toHaveAttribute(
    'aria-valuenow',
    '90'
  );
  await userEvent.click(screen.getByRole('button', { name: 'Add savings to Laptop' }));
  const dialog = within(screen.getByRole('dialog'));
  await userEvent.type(dialog.getByLabelText('Amount (Rs)'), '100');
  await userEvent.click(dialog.getByRole('button', { name: 'Add savings' }));
  expect(await screen.findByText('You reached your goal: Laptop')).toBeInTheDocument();
});

test.each([
  ['USER', false],
  ['ADMIN', true],
])('the menu of a %s has reports, and the admin area: %s', async (role, hasAdmin) => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  open(
    '/overview',
    <AuthContext value={{ user: { name: 'Sara', email: 'sara@example.com', role } }}>
      <AppLayout />
    </AuthContext>
  );
  await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
  const menu = within(screen.getByRole('dialog', { name: 'Menu' }));
  expect(menu.getByRole('link', { name: 'Reports' })).toBeInTheDocument();
  expect(Boolean(menu.queryByRole('link', { name: 'Admin' }))).toBe(hasAdmin);
  await userEvent.click(menu.getByRole('link', { name: 'Reports' }));
  expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
});

test('without movement a number shows its exact value at once', () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  const { container, rerender } = render(<AnimatedNumber value={1250.5} />);
  expect(container.querySelector('[aria-hidden]')).toHaveTextContent('Rs 1,250.50');
  rerender(<AnimatedNumber value={-3} />);
  expect(container.querySelector('[aria-hidden]')).toHaveTextContent('−Rs 3');
});
