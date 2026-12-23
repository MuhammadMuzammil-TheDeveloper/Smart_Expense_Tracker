import { Router } from 'express';
import { downloadReport, getReport } from '../controllers/report.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { reportSchema } from '../validators/report.validator.js';

const router = Router();

router.use(authenticate, validate(reportSchema, 'query'));

router.get('/', getReport);
router.get('/pdf', downloadReport('pdf'));
router.get('/csv', downloadReport('csv'));

export default router;
