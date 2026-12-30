import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import CoinLoader from '../../../components/CoinLoader.jsx';
import { useAuth } from '../hooks/useAuth.js';

const SLOW_MS = 4000;

const CheckingSession = () => {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grid min-h-dvh place-content-center px-5 text-center text-lg">
      <CoinLoader>
        {isSlow ? 'The server is starting. This can take up to a minute.' : 'Checking your login'}
      </CoinLoader>
    </div>
  );
};

// Pages inside this route need a logged-in user.
export const RequireAuth = () => {
  const { status, notice, reload } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <CheckingSession />;

  if (status === 'unavailable') {
    return (
      <section className="mx-auto max-w-xl px-5 py-24">
        <h1 className="page-title">Your login could not be checked</h1>
        <p className="mt-4 text-lg text-muted">
          The server did not answer. You are still logged in on this device.
        </p>
        <button type="button" onClick={reload} className="button-primary mt-8">
          Try again
        </button>
      </section>
    );
  }

  if (status === 'signedOut') {
    // Remember the page, so logging in leads back to it.
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from, notice }} />;
  }

  return <Outlet />;
};

// Login and register make no sense for someone who is already logged in.
export const RequireGuest = () => {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <CheckingSession />;
  if (status === 'signedIn') return <Navigate to={location.state?.from ?? '/overview'} replace />;

  return <Outlet />;
};
