import Joi from 'joi';
import { amountField, categoryIdField, monthField } from './common.validator.js';

const limitAmount = amountField.positive().required();

export const monthSchema = Joi.object({ month: monthField });

export const createBudgetSchema = Joi.object({
  categoryId: categoryIdField.required(),
  month: monthField,
  limitAmount,
});

// The category and month stay fixed. For another one, create another budget.
export const updateBudgetSchema = Joi.object({ limitAmount });
