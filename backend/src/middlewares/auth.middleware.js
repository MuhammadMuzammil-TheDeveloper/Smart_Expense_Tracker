import * as authService from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';

// Requires a valid "Authorization: Bearer <token>" header and sets req.user.
export const authenticate = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Please log in to continue');
  }

  req.user = await authService.getUserFromToken(token);
  next();
};

// Use after authenticate: router.get('/', authenticate, authorize(ROLES.ADMIN), controller)
export const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to do this');
    }
    next();
  };
