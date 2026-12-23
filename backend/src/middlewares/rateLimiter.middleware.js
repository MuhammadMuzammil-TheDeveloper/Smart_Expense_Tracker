import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';

const WINDOW_MS = 15 * 60 * 1000;

// Every limit counts requests per IP address in a 15 minute window.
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

export const apiLimiter = createLimiter(300);

// Slows down password guessing. Successful requests are not counted.
export const credentialsLimiter = createLimiter(20, { skipSuccessfulRequests: true });

// Stops someone from flooding an inbox with reset emails.
export const resetEmailLimiter = createLimiter(5);
