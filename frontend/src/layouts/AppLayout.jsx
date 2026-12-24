import {
  ChartNoAxesColumn,
  CircleUserRound,
  FileDown,
  Gauge,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Shapes,
  ShieldUser,
  Target,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../features/auth/hooks/useAuth.js';
import { useLogout } from '../features/auth/hooks/useLogout.js';

// The sidebar shows all entries. On mobile the main ones are in the tab bar, which has room for
// five, and the others are icons at the top. Reports are reached from the overview and analytics,
// and the admin area from the account page.
const navItems = [
  { to: '/overview', label: 'Overview', Icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', Icon: ReceiptText },
  { to: '/budgets', label: 'Budgets', Icon: Gauge },
  { to: '/goals', label: 'Goals', Icon: Target },
  { to: '/analytics', label: 'Analytics', Icon: ChartNoAxesColumn },
];
const reportsItem = { to: '/reports', label: 'Reports', Icon: FileDown };
const adminItem = { to: '/admin', label: 'Admin', Icon: ShieldUser };
const secondaryItems = [
  { to: '/categories', label: 'Categories', Icon: Shapes },
  { to: '/account', label: 'Account', Icon: CircleUserRound },
];

const Sidebar = () => {
  const { user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();
  const items = [...navItems, reportsItem, ...secondaryItems];
  if (user.role === 'ADMIN') items.push(adminItem);

  return (
    <aside className="brand-panel sticky top-0 hidden h-dvh flex-col overflow-y-auto p-5 lg:flex">
      <div className="px-2 py-3">
        <Logo to="/overview" />
      </div>

      <nav aria-label="Main" className="mt-8 grid gap-1">
        {items.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className="flex h-12 items-center gap-3 rounded-lg px-3 font-bold text-white/80 hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-[#0f3b3a]"
          >
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-8">
        <div className="border-t border-white/20 px-2 pt-5">
          <p className="truncate font-bold">{user.name}</p>
          <p className="truncate text-sm text-white/75">{user.email}</p>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-lg px-2 font-bold hover:bg-white/10"
          >
            <LogOut aria-hidden="true" className="size-5" />
            Log out
          </button>
          <ThemeToggle className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-white/10" />
        </div>
      </div>
    </aside>
  );
};

const MobileTabBar = () => (
  <nav
    aria-label="Main"
    className="fixed inset-x-0 bottom-0 z-10 grid auto-cols-fr grid-flow-col border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
  >
    {navItems.map(({ to, label, Icon }) => (
      <NavLink
        key={to}
        to={to}
        className="group grid justify-items-center gap-0.5 py-2 text-xs text-muted sm:text-sm focus-visible:-outline-offset-3 aria-[current=page]:font-bold aria-[current=page]:text-ink"
      >
        <span className="grid h-8 w-14 place-items-center rounded-full group-aria-[current=page]:bg-tint">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        {label}
      </NavLink>
    ))}
  </nav>
);

// The logged-in application.
const AppLayout = () => (
  <div className="lg:grid lg:grid-cols-[17rem_1fr]">
    <Sidebar />
    <div className="min-w-0">
      <header className="flex items-center justify-between px-5 pt-4 sm:px-8 lg:hidden">
        <Logo to="/overview" />
        <div className="flex">
          <ThemeToggle />
          {secondaryItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              aria-label={label}
              className="icon-button aria-[current=page]:bg-tint"
            >
              <Icon aria-hidden="true" className="size-5" />
            </NavLink>
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-32 sm:px-8 lg:px-12 lg:pt-14 lg:pb-16">
        <Outlet />
      </main>
    </div>
    <MobileTabBar />
  </div>
);

export default AppLayout;
