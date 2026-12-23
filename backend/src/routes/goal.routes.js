import { Router } from 'express';
import * as goalController from '../controllers/goal.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  addSavingsSchema,
  createGoalSchema,
  updateGoalSchema,
} from '../validators/goal.validator.js';

const router = Router();

// Every goal route needs a logged-in user.
router.use(authenticate);

router.get('/', goalController.listGoals);
router.post('/', validate(createGoalSchema), goalController.createGoal);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateGoalSchema),
  goalController.updateGoal
);
router.post(
  '/:id/savings',
  validate(idParamSchema, 'params'),
  validate(addSavingsSchema),
  goalController.addSavings
);
router.delete('/:id', validate(idParamSchema, 'params'), goalController.deleteGoal);

export default router;
