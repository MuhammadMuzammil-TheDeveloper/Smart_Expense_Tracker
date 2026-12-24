import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import AdminLayout from '../src/features/admin/components/AdminLayout.jsx';
import { RequireAuth, RequireGuest } from '../src/features/auth/components/RouteGuards.jsx';
import AuthProvider from '../src/features/auth/context/AuthProvider.jsx';
import LoginPage from '../src/features/auth/pages/LoginPage.jsx';
import { apiClient } from '../src/services/apiClient.js';
import { tokenStorage } from '../src/services/tokenStorage.js';

const user = { id: '1', name: 'Sara', email: 'sara@example.com', role: 'USER' };

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route element={<RequireGuest />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/overview" element={<p>Overview page</p>} />
            <Route path="/budgets" element={<p>Budgets page</p>} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<p>Admin page</p>} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

const logIn = async () => {
  await userEvent.type(screen.getByLabelText('Email'), user.email);
  await userEvent.type(screen.getByLabelText('Password'), 'passw0rd1');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

test('a visitor is asked to log in, then returns to the wanted page', async () => {
  vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { user, token: 'abc' } });
  open('/budgets');
  await logIn();
  expect(await screen.findByText('Budgets page')).toBeInTheDocument();
  expect(tokenStorage.get()).toBe('abc');
});

test('a wrong password shows the message of the server', async () => {
  const message = 'Email or password is incorrect';
  vi.spyOn(apiClient, 'post').mockRejectedValue({ status: 401, message, errors: [] });
  open('/login');
  await logIn();
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(tokenStorage.get()).toBeNull();
});

test.each([
  ['USER', 'Overview page'],
  ['ADMIN', 'Admin page'],
])('the admin area sends a %s to: %s', async (role, text) => {
  tokenStorage.set('abc');
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { user: { ...user, role } } });
  open('/admin');
  expect(await screen.findByText(text)).toBeInTheDocument();
});

test('a server that does not answer does not log the user out', async () => {
  tokenStorage.set('abc');
  vi.spyOn(apiClient, 'get').mockRejectedValue({ status: null, message: 'x', errors: [] });
  open('/overview');
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  expect(tokenStorage.get()).toBe('abc');
});
