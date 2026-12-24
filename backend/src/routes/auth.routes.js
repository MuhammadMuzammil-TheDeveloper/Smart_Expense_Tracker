import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  credentialsLimiter,
  registerLimiter,
  resetEmailLimiter,
} from '../middlewares/rateLimiter.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post(
  '/register',
  registerLimiter,
  credentialsLimiter,
  validate(registerSchema),
  authController.register
);
router.post('/login', credentialsLimiter, validate(loginSchema), authController.login);
router.post(
  '/forgot-password',
  resetEmailLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  '/reset-password',
  credentialsLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

router.get('/me', authenticate, authController.getCurrentUser);
router.post('/logout', authenticate, authController.logout);

export default router;
