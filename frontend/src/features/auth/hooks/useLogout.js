import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './useAuth.js';

export const useLogout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    // Leave first, so the page guard does not remember the page for the next login.
    await navigate('/');
    await logout();
  };

  return { handleLogout, isLoggingOut };
};
