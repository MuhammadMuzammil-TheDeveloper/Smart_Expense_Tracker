import {
  ChartNoAxesColumn,
  CircleUserRound,
  FileDown,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Shapes,
  ShieldUser,
  Target,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../features/auth/hooks/useAuth.js';
import { useLogout } from '../features/auth/hooks/useLogout.js';

// The tab bar of phones has room for the first five. The menu and the sidebar have all of them.
const mainItems = [
  { to: '/overview', label: 'Overview', Icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', Icon: ReceiptText },
  { to: '/budgets', label: 'Budgets', Icon: Gauge },
  { to: '/goals', label: 'Goals', Icon: Target },
  { to: '/analytics', label: 'Analytics', Icon: ChartNoAxesColumn },
];
const otherItems = [
  { to: '/reports', label: 'Reports', Icon: FileDown },
  { to: '/categories', label: 'Categories', Icon: Shapes },
  { to: '/account', label: 'Account', Icon: CircleUserRound },
];
const adminItem = { to: '/admin', label: 'Admin', Icon: ShieldUser };

// "transitionName" lets the highlight glide from one item to the next when the page changes.
const NavList = ({ transitionName, onNavigate }) => {
  const { user } = useAuth();
  const items = [...mainItems, ...otherItems];
  if (user.role === 'ADMIN') items.push(adminItem);

  return items.map(({ to, label, Icon }) => (
    <NavLink
      key={to}
      to={to}
      viewTransition
      onClick={onNavigate}
      className="group relative flex h-12 items-center gap-3 rounded-xl px-3 font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:text-[#0f3b3a]"
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-white"
              style={{ viewTransitionName: transitionName }}
            />
          )}
          <Icon
            aria-hidden="true"
            className="relative size-5 transition-transform duration-300 ease-settle motion-safe:group-hover:scale-115"
          />
          <span className="relative">{label}</span>
        </>
      )}
    </NavLink>
  ));
};

const UserFooter = () => {
  const { user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();

  return (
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
          className="flex h-11 cursor-pointer items-center gap-2 rounded-lg px-2 font-bold transition-colors hover:bg-white/10"
        >
          <LogOut aria-hidden="true" className="size-5" />
          Log out
        </button>
        <ThemeToggle className="grid size-11 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-white/10" />
      </div>
    </div>
  );
};

const Sidebar = () => (
  <aside className="brand-panel sticky top-0 hidden h-dvh flex-col overflow-y-auto p-5 lg:flex">
    <div className="px-2 py-3">
      <Logo to="/overview" />
    </div>
    <nav aria-label="Main" className="mt-8 grid gap-1">
      <NavList transitionName="active-item" />
    </nav>
    <UserFooter />
  </aside>
);

// All pages, for phones and tablets.
const MenuSheet = ({ onClose }) => {
  const dialogRef = useRef(null);
  const openedFromRef = useRef(null);
  useEffect(() => {
    openedFromRef.current ??= document.activeElement;
    if (!dialogRef.current.open) dialogRef.current.showModal();
    return () => openedFromRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the dark area outside belongs to the dialog element itself.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="dialog menu-sheet brand-panel mr-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] rounded-l-3xl shadow-2xl"
    >
      <div className="flex min-h-full flex-col p-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="ml-auto grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-white/10"
        >
          <X aria-hidden="true" className="size-6" />
        </button>
        <nav aria-label="All pages" className="mt-2 grid gap-1">
          <NavList onNavigate={onClose} />
        </nav>
        <UserFooter />
      </div>
    </dialog>
  );
};

const MobileHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="flex items-center justify-between px-5 pt-4 sm:px-8 lg:hidden">
      <Logo to="/overview" />
      <div className="flex">
        <ThemeToggle />
        <button
          type="button"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Menu"
          aria-haspopup="dialog"
          className="icon-button"
        >
          <Menu aria-hidden="true" className="size-6" />
        </button>
      </div>
      {isMenuOpen && <MenuSheet onClose={() => setIsMenuOpen(false)} />}
    </header>
  );
};

const MobileTabBar = () => (
  <nav
    aria-label="Main"
    style={{ viewTransitionName: 'tab-bar' }}
    className="fixed inset-x-0 bottom-0 z-10 grid auto-cols-fr grid-flow-col border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-18px_rgb(9_48_46/0.4)] lg:hidden"
  >
    {mainItems.map(({ to, label, Icon }) => (
      <NavLink
        key={to}
        to={to}
        viewTransition
        className="group grid justify-items-center gap-0.5 py-2 text-xs text-muted sm:text-sm focus-visible:-outline-offset-3 aria-[current=page]:font-bold aria-[current=page]:text-ink"
      >
        {({ isActive }) => (
          <>
            <span className="relative grid h-8 w-14 place-items-center transition-transform group-active:scale-90">
              {isActive && (
                <span aria-hidden="true" className="pop absolute inset-0 rounded-full bg-tint" />
              )}
              <Icon aria-hidden="true" className="relative size-5" />
            </span>
            {label}
          </>
        )}
      </NavLink>
    ))}
  </nav>
);

// The logged-in application.
const AppLayout = () => {
  const { pathname } = useLocation();
  const isBackOrForward = useNavigationType() === 'POP';
  // A new page starts at its top. Filters change only the part after "?", so they do not scroll,
  // and for the back button the browser restores the position by itself.
  useEffect(() => {
    if (!isBackOrForward) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page changes
  }, [pathname]);

  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr]">
      <Sidebar />
      <div className="min-w-0">
        <MobileHeader />
        <main
          style={{ viewTransitionName: 'page' }}
          className="mx-auto max-w-6xl px-5 pt-8 pb-32 sm:px-8 lg:px-12 lg:pt-14 lg:pb-16"
        >
          <Outlet />
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
};

export default AppLayout;
