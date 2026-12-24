import { LogOut } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { useLogout } from '../hooks/useLogout.js';

const roleNames = { USER: 'User', ADMIN: 'Admin' };

const getInitials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

const AccountPage = () => {
  const { user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();

  const details = [
    ['Email', user.email],
    ['Role', roleNames[user.role]],
    [
      'Member since',
      new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }),
    ],
  ];

  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-extrabold tracking-tight">Account</h1>

      <div className="mt-8 rounded-2xl bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <span
            aria-hidden="true"
            className="grid size-16 shrink-0 place-items-center rounded-full bg-tint text-xl font-extrabold"
          >
            {getInitials(user.name)}
          </span>
          <p className="min-w-0 text-2xl font-bold wrap-anywhere">{user.name}</p>
        </div>
        <dl className="mt-8">
          {details.map(([label, value]) => (
            <div key={label} className="border-t border-line py-4 sm:grid sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">{label}</dt>
              <dd className="font-bold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {user.role === 'ADMIN' && (
        <p className="mt-6">
          <Link to="/admin" className="text-link">
            Open the admin area
          </Link>
        </p>
      )}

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
    </section>
  );
};

export default AccountPage;
