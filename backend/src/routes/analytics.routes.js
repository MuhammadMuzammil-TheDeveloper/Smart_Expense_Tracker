import { Router } from 'express';
import { getAnalytics } from '../controllers/analytics.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { analyticsSchema } from '../validators/analytics.validator.js';

const router = Router();

router.get('/', authenticate, validate(analyticsSchema, 'query'), getAnalytics);

export default router;
