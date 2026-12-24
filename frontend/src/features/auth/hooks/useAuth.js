import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.js';

// Gives any component { user, status, notice, login, register, logout, updateProfile,
// changePassword, reload, endSession }.
export const useAuth = () => useContext(AuthContext);
