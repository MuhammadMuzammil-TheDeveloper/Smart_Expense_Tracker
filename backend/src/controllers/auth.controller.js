import { accountLimiter } from '../middlewares/rateLimiter.middleware.js';
import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const register = async (req, res) => {
  const data = await authService.register(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Account created', data });
};

export const login = async (req, res) => {
  const data = await authService.login(req.body);
  sendSuccess(res, { message: 'Logged in', data });
};

export const logout = async (req, res) => {
  await authService.logout(req.user.id);
  sendSuccess(res, { message: 'Logged out' });
};

export const getCurrentUser = (req, res) => {
  sendSuccess(res, { message: 'Current user', data: { user: req.user } });
};

export const updateProfile = async (req, res) => {
  const user = await authService.updateProfile(req.user.id, req.body);
  sendSuccess(res, { message: 'Profile saved', data: { user } });
};

export const changePassword = async (req, res) => {
  const data = await authService.changePassword(req.user, req.body);
  sendSuccess(res, { message: 'Password changed', data });
};

export const forgotPassword = async (req, res) => {
  await authService.requestPasswordReset(req.body);
  sendSuccess(res, {
    message: 'If an account uses this email, a password reset link is on its way.',
  });
};

export const resetPassword = async (req, res) => {
  const { email } = await authService.resetPassword(req.body);
  // Wrong guesses of a stranger must not keep the owner out after a reset.
  await accountLimiter.resetKey(email);
  sendSuccess(res, { message: 'Password changed. Please log in with your new password.' });
};
