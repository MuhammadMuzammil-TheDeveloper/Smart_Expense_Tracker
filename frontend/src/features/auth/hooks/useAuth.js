import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.js';

// Gives any component { user, status, login, register, logout, reload, endSession }.
export const useAuth = () => useContext(AuthContext);
