import { Router } from 'express';
import * as budgetController from '../controllers/budget.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createBudgetSchema,
  monthSchema,
  updateBudgetSchema,
} from '../validators/budget.validator.js';
import { idParamSchema } from '../validators/common.validator.js';

const router = Router();

// Every budget route needs a logged-in user.
router.use(authenticate);

router.get('/', validate(monthSchema, 'query'), budgetController.listBudgets);
router.post('/', validate(createBudgetSchema), budgetController.createBudget);
router.post('/copy-previous', validate(monthSchema), budgetController.copyPreviousMonth);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateBudgetSchema),
  budgetController.updateBudget
);
router.delete('/:id', validate(idParamSchema, 'params'), budgetController.deleteBudget);

export default router;
