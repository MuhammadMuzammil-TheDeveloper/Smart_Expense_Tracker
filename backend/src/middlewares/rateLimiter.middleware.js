import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { SharedRateLimitStore } from '../utils/SharedRateLimitStore.js';

const WINDOW_MS = 15 * 60 * 1000;

// Limits count requests per IP address in a 15 minute window, unless they have a keyGenerator.
const createLimiter = (limit, options = {}) =>
  rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(new ApiError(429, 'Too many requests. Please try again in 15 minutes.'));
    },
    ...options,
  });

// The limits that protect accounts must hold when the host runs several copies of the app.
const createSharedLimiter = (name, limit, options) =>
  createLimiter(limit, {
    ...options,
    ...(env.isServerless && { store: new SharedRateLimitStore(name) }),
  });

// Generous, because one page view sends several requests and a household shares one address.
export const apiLimiter = createLimiter(1500);

// Slows down password guessing. Successful requests are not counted.
export const credentialsLimiter = createSharedLimiter('credentials', 20, { skipSuccessfulRequests: true });

// Protects one account when the guesses come from many addresses. Runs after validation, and counts
// unknown emails too, so it does not reveal which accounts exist.
export const accountLimiter = createSharedLimiter('account', 20, {
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.user?.email ?? req.body.email,
  handler: (req, res, next) => {
    next(
      new ApiError(
        429,
        'Too many wrong passwords for this account. Try again in 15 minutes, or reset your password.'
      )
    );
  },
});

// Stops a script from creating masses of accounts. A whole class can still register together.
export const registerLimiter = createSharedLimiter('register', 50);

// Stops someone from flooding an inbox with reset emails.
export const resetEmailLimiter = createSharedLimiter('reset-email', 5);
