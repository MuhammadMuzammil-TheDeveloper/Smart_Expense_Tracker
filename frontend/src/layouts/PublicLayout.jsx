import { Link, Outlet } from 'react-router';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../features/auth/hooks/useAuth.js';
import BackendStatus from '../features/health/components/BackendStatus.jsx';

// Pages anyone can open: the home page and "page not found".
const PublicLayout = () => {
  const { status } = useAuth();

  return (
    <div className="mx-auto flex min-h-dvh max-w-7xl flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-5">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 font-bold sm:gap-3">
          <ThemeToggle />
          {status === 'signedOut' && (
            <Link to="/login" className="px-2 py-2.5 whitespace-nowrap hover:underline">
              Log in
            </Link>
          )}
          {(status === 'signedIn' || status === 'unavailable') && (
            <Link to="/overview" className="px-2 py-2.5 whitespace-nowrap hover:underline">
              Overview
            </Link>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-6 text-sm text-muted">
        <p>A Web Engineering course project</p>
        <BackendStatus />
      </footer>
    </div>
  );
};

export default PublicLayout;
