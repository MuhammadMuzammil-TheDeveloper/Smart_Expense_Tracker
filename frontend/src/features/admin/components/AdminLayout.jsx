import { NavLink, Navigate, Outlet } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth.js';

const tabs = [
  { to: '/admin', label: 'Statistics', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/categories', label: 'Categories' },
];

// Hides the pages from normal users. The API checks the role again on every request.
const AdminLayout = () => {
  const { user } = useAuth();
  if (user.role !== 'ADMIN') return <Navigate to="/overview" replace />;

  return (
    <>
      <h1 className="page-title">Admin</h1>
      <nav aria-label="Admin" className="mt-6 flex w-fit rounded-xl bg-line/60 p-1">
        {tabs.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="grid h-10 place-items-center rounded-lg px-3 font-bold text-muted transition-colors hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-ink sm:px-5"
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
};

export default AdminLayout;
