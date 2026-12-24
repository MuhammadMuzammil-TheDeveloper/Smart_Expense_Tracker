import { LogOut } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import Toast from '../../../components/Toast.jsx';
import PasswordForm from '../components/PasswordForm.jsx';
import ProfileForm from '../components/ProfileForm.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useLogout } from '../hooks/useLogout.js';

const roleNames = { USER: 'User', ADMIN: 'Admin' };

const getInitials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0].toUpperCase())
    .join('');

const AccountPage = () => {
  const { user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();
  const [toast, setToast] = useState('');
  const dismissToast = useCallback(() => setToast(''), []);
  // A new key gives an empty password form after each change.
  const [passwordChanges, setPasswordChanges] = useState(0);

  const details = [
    ['Email', user.email],
    ['Role', roleNames[user.role]],
    [
      'Member since',
      new Date(user.createdAt).toLocaleDateString('en-GB', { dateStyle: 'long' }),
    ],
  ];

  return (
    <>
      <h1 className="page-title">Account</h1>

      <section
        aria-label="Your details"
        className="brand-panel enter mt-8 flex flex-wrap items-center gap-x-10 gap-y-6 rounded-3xl p-6 sm:p-8"
      >
        <div className="flex min-w-0 items-center gap-5">
          <span
            aria-hidden="true"
            className="grid size-18 shrink-0 place-items-center rounded-full bg-white text-2xl font-extrabold text-[#0f3b3a]"
          >
            {getInitials(user.name)}
          </span>
          <p className="min-w-0 text-2xl font-bold wrap-anywhere">{user.name}</p>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-white/80">{label}</dt>
              <dd className="font-bold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        <div className="enter" style={{ '--i': 1 }}>
          <ProfileForm onSaved={setToast} />
        </div>
        <div className="enter" style={{ '--i': 2 }}>
          <PasswordForm
            key={passwordChanges}
            onSaved={(message) => {
              setPasswordChanges((count) => count + 1);
              setToast(message);
            }}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="button-secondary"
        >
          <LogOut aria-hidden="true" className="size-5" />
          Log out
        </button>
        <p className="text-muted">This logs you out on every device.</p>
      </div>
      {user.role === 'ADMIN' && (
        <p className="mt-6">
          <Link to="/admin" viewTransition className="text-link">
            Open the admin area
          </Link>
        </p>
      )}

      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
};

export default AccountPage;
