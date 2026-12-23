import Joi from 'joi';
import { amountField, categoryIdField } from './common.validator.js';

const month = Joi.string()
  .pattern(/^20\d{2}-(0[1-9]|1[0-2])$/)
  .required()
  .messages({
    'any.required': 'Choose a month',
    'string.empty': 'Choose a month',
    'string.pattern.base': 'Month must be in the form YYYY-MM',
  });

const limitAmount = amountField.positive().required();

export const monthSchema = Joi.object({ month });

export const createBudgetSchema = Joi.object({
  categoryId: categoryIdField.required(),
  month,
  limitAmount,
});

// The category and month stay fixed. For another one, create another budget.
export const updateBudgetSchema = Joi.object({ limitAmount });
