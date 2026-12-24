import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { RequireAuth, RequireGuest } from '../src/features/auth/components/RouteGuards.jsx';
import AuthProvider from '../src/features/auth/context/AuthProvider.jsx';
import AccountPage from '../src/features/auth/pages/AccountPage.jsx';
import LoginPage from '../src/features/auth/pages/LoginPage.jsx';
import { apiClient } from '../src/services/apiClient.js';
import { tokenStorage } from '../src/services/tokenStorage.js';

const user = {
  id: '1',
  name: 'Sara Khan',
  email: 'sara@example.com',
  role: 'USER',
  createdAt: '2026-11-17T10:00:00Z',
};

const openAccount = async () => {
  tokenStorage.set('old-token');
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { user } });
  render(
    <MemoryRouter initialEntries={['/account']}>
      <AuthProvider>
        <Routes>
          <Route element={<RequireGuest />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/account" element={<AccountPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
  await screen.findByRole('heading', { name: 'Account' });
};

test('a new name is saved and shown', async () => {
  await openAccount();
  const patch = vi
    .spyOn(apiClient, 'patch')
    .mockResolvedValue({ data: { user: { ...user, name: 'Sara Ali' } } });
  const field = screen.getByLabelText('Name');
  await userEvent.clear(field);
  await userEvent.type(field, 'Sara Ali');
  await userEvent.click(screen.getByRole('button', { name: 'Save name' }));

  expect(await screen.findByText('Name saved')).toBeInTheDocument();
  expect(screen.getByText('Sara Ali')).toBeInTheDocument();
  expect(patch).toHaveBeenCalledWith('/auth/me', { name: 'Sara Ali' });
});

const changePassword = async () => {
  await userEvent.type(screen.getByLabelText('Current password'), 'passw0rd1');
  await userEvent.type(screen.getByLabelText('New password'), 'newpass123');
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
};

test('after a new password the session continues with the new token', async () => {
  await openAccount();
  const post = vi
    .spyOn(apiClient, 'post')
    .mockResolvedValue({ data: { user, token: 'new-token' } });
  await changePassword();

  expect(await screen.findByText('Password changed')).toBeInTheDocument();
  expect(tokenStorage.get()).toBe('new-token');
  expect(screen.getByLabelText('New password')).toHaveValue('');
  expect(post).toHaveBeenCalledWith('/auth/change-password', {
    currentPassword: 'passw0rd1',
    newPassword: 'newpass123',
  });
});

test('a wrong current password is shown at its field', async () => {
  await openAccount();
  const message = 'This is not your current password';
  vi.spyOn(apiClient, 'post').mockRejectedValue({
    status: 400,
    message,
    errors: [{ field: 'currentPassword', message }],
  });
  await changePassword();
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(screen.getByLabelText('Current password')).toBeInvalid();
  expect(tokenStorage.get()).toBe('old-token');
});

test('when the session ends, the login page says why', async () => {
  await openAccount();
  // The real client, with an answer of the server instead of the network
  const adapter = vi.fn().mockRejectedValue({
    config: { headers: { Authorization: 'Bearer old-token' } },
    response: { status: 401, data: { message: 'Your session has expired', errors: [] } },
  });
  await userEvent.type(screen.getByLabelText('Name'), 'x');
  const { patch } = apiClient;
  vi.spyOn(apiClient, 'patch').mockImplementation((url, values) =>
    patch.call(apiClient, url, values, { adapter })
  );
  await userEvent.click(screen.getByRole('button', { name: 'Save name' }));

  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  expect(screen.getByText(/Your session has ended/)).toBeInTheDocument();
});
