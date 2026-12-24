import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import ErrorPage from '../src/pages/ErrorPage.jsx';

test('a page that crashes is replaced by a page with a way out', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const Broken = () => {
    throw new Error('internal detail');
  };
  const routes = [{ path: '/', element: <Broken />, errorElement: <ErrorPage /> }];
  render(<RouterProvider router={createMemoryRouter(routes)} />);
  expect(await screen.findByRole('button', { name: 'Load again' })).toBeInTheDocument();
  expect(screen.queryByText(/internal detail/)).not.toBeInTheDocument();
});
