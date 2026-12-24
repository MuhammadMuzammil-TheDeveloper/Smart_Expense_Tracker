import { useCallback, useEffect, useMemo, useState } from 'react';
import { setSessionExpiredHandler } from '../../../services/apiClient.js';
import { tokenStorage } from '../../../services/tokenStorage.js';
import * as authService from '../services/authService.js';
import { AuthContext } from './AuthContext.js';

const SIGNED_OUT = { status: 'signedOut', user: null };

// "notice" says why the user was logged out, when they did not do it themselves.
// status: 'loading' | 'signedIn' | 'signedOut' | 'unavailable' (API could not confirm the login)
const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() =>
    tokenStorage.get() ? { status: 'loading', user: null } : SIGNED_OUT
  );

  const endSession = useCallback(() => {
    tokenStorage.clear();
    setSession(SIGNED_OUT);
  }, []);

  const startSession = useCallback(({ user, token }) => {
    tokenStorage.set(token);
    setSession({ status: 'signedIn', user });
  }, []);

  // Finds out who the stored token belongs to.
  const reload = useCallback(async () => {
    setSession({ status: 'loading', user: null });
    try {
      setSession({ status: 'signedIn', user: await authService.fetchCurrentUser() });
    } catch (error) {
      // A 401 already ended the session. For other failures keep the token, so a retry can work.
      if (error.status !== 401) {
        setSession({ status: 'unavailable', user: null });
      }
    }
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      tokenStorage.clear();
      setSession({ ...SIGNED_OUT, notice: 'Your session has ended. Please log in again.' });
    });
    if (tokenStorage.get()) {
      reload();
    }
  }, [reload]);

  const value = useMemo(
    () => ({
      ...session,
      reload,
      endSession,
      login: async (values) => startSession(await authService.login(values)),
      register: async (values) => startSession(await authService.register(values)),
      updateProfile: async (values) => {
        const user = await authService.updateProfile(values);
        setSession({ status: 'signedIn', user });
      },
      changePassword: async (values) => startSession(await authService.changePassword(values)),
      logout: async () => {
        try {
          await authService.logout();
        } catch {
          // Even if the API cannot be reached, log out on this device.
        }
        endSession();
      },
    }),
    [session, reload, startSession, endSession]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
};

export default AuthProvider;
