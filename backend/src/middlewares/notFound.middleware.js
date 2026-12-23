import { ApiError } from '../utils/ApiError.js';

// Runs when no route matched the request.
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));
};
