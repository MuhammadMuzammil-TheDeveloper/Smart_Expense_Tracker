import { Router } from 'express';
import * as transactionController from '../controllers/transaction.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createTransactionSchema,
  listTransactionsSchema,
  updateTransactionSchema,
} from '../validators/transaction.validator.js';

const router = Router();

// Every transaction route needs a logged-in user.
router.use(authenticate);

router.get('/', validate(listTransactionsSchema, 'query'), transactionController.listTransactions);
router.post('/', validate(createTransactionSchema), transactionController.createTransaction);
router.get('/:id', validate(idParamSchema, 'params'), transactionController.getTransaction);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateTransactionSchema),
  transactionController.updateTransaction
);
router.delete('/:id', validate(idParamSchema, 'params'), transactionController.deleteTransaction);

export default router;
