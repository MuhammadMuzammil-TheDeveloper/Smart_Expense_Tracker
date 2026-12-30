import { waitUntil } from '@vercel/functions';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import * as userRepository from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { isDuplicateKeyError } from '../utils/mongoErrors.js';
import {
  createAccessToken,
  createResetToken,
  hashResetToken,
  verifyAccessToken,
} from '../utils/token.js';
import { sendPasswordResetEmail } from './email.service.js';

const SALT_ROUNDS = 12;
const RESET_TOKEN_MINUTES = 15;

// Compared against when the email is unknown, so both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', SALT_ROUNDS);

// The only user fields that ever leave the API.
const toPublicUser = ({ id, name, email, role, createdAt }) => ({
  id,
  name,
  email,
  role,
  createdAt,
});

const createSession = (user) => ({ user: toPublicUser(user), token: createAccessToken(user) });

export const register = async ({ name, email, password }) => {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await userRepository.createUser({ name, email, passwordHash });
    return createSession(user);
  } catch (error) {
    // The unique index on email decides, which also covers two sign-ups at the same moment.
    if (isDuplicateKeyError(error)) {
      const message = 'An account with this email already exists';
      throw new ApiError(409, message, [{ field: 'email', message }]);
    }
    throw error;
  }
};

export const login = async ({ email, password }) => {
  const user = await userRepository.findByEmailWithPassword(email);
  const isPasswordCorrect = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  // One message for both cases, so nobody can find out which emails have accounts.
  if (!user || !isPasswordCorrect) {
    throw new ApiError(401, 'Email or password is incorrect');
  }
  // Said only after the correct password, so strangers learn nothing about the account.
  if (user.isBlocked) {
    throw new ApiError(403, 'This account is blocked. Contact the administrator.');
  }

  return createSession(user);
};

export const getUserFromToken = async (token) => {
  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again.');
  }

  // Reading the user each time means role changes and logouts apply immediately.
  const user = await userRepository.findById(payload.sub);
  if (!user || user.isBlocked || user.tokenVersion !== payload.tokenVersion) {
    throw new ApiError(401, 'Your session has expired. Please log in again.');
  }

  return toPublicUser(user);
};

export const logout = (userId) => userRepository.invalidateTokens(userId);

export const updateProfile = async (userId, changes) =>
  toPublicUser(await userRepository.updateProfile(userId, changes));

// Ends every session, and returns a new one for the device that made the change.
export const changePassword = async ({ id, email }, { currentPassword, newPassword }) => {
  const { passwordHash, tokenVersion } = await userRepository.findByEmailWithPassword(email);
  if (!(await bcrypt.compare(currentPassword, passwordHash))) {
    // Not 401, because the session itself is still valid.
    const message = 'This is not your current password';
    throw new ApiError(400, message, [{ field: 'currentPassword', message }]);
  }

  const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  const user = await userRepository.changePassword(id, tokenVersion, newHash);
  // The password was changed or the user logged out elsewhere in the meantime.
  if (!user) throw new ApiError(401, 'Your session has expired. Please log in again.');
  return createSession(user);
};

export const requestPasswordReset = async ({ email }) => {
  // The same answer for every address, so it does not reveal which accounts exist.
  if (env.isProduction && !env.smtp) {
    throw new ApiError(503, 'Password reset by email is not available yet.');
  }

  const token = createResetToken();
  const user = await userRepository.saveResetToken(email, {
    resetTokenHash: hashResetToken(token),
    resetTokenExpiresAt: new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000),
  });

  if (!user) return;

  // Browsers never send the part after "#" to a server, so the token stays out of access logs.
  const resetUrl = `${env.clientUrl}/reset-password#token=${token}`;

  // Not awaited: a slower answer would reveal that the account exists.
  const sending = sendPasswordResetEmail({
    name: user.name,
    email: user.email,
    resetUrl,
    validMinutes: RESET_TOKEN_MINUTES,
  }).catch((error) => console.error('Password reset email could not be sent:', error.message));
  // Vercel would otherwise stop the app as soon as the answer is sent.
  waitUntil(sending);
};

export const resetPassword = async ({ token, password }) => {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userRepository.resetPassword(hashResetToken(token), passwordHash);

  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired. Request a new one.');
  }
  return toPublicUser(user);
};
