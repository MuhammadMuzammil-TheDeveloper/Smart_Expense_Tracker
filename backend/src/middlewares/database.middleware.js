import { isDatabaseConnected } from '../repositories/health.repository.js';
import { ApiError } from '../utils/ApiError.js';

// Answers at once while the database is away. Without it every request would wait 10 seconds first.
export const requireDatabase = (req, res, next) => {
  if (!isDatabaseConnected()) {
    throw new ApiError(503, 'The database is not available right now. Please try again shortly.');
  }
  next();
};
