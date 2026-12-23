import Joi from 'joi';
import { amountField, calendarDateField } from './common.validator.js';

const title = Joi.string()
  .trim()
  .replace(/\s+/g, ' ')
  .max(60)
  .messages({
    'any.required': 'Enter a title',
    'string.empty': 'Enter a title',
    'string.max': 'Title must be 60 characters or fewer',
  });

const targetDate = calendarDateField
  .custom((value, helpers) =>
    value.getUTCFullYear() > 2100 ? helpers.error('date.far') : value
  )
  .messages({ 'date.far': 'Date is too far in the future' });

const fields = {
  title,
  targetAmount: amountField.positive(),
  savedAmount: amountField.min(0),
  targetDate,
};

// goal.service.js checks that the date is not in the past.
export const createGoalSchema = Joi.object({
  title: title.required(),
  targetAmount: fields.targetAmount.required(),
  savedAmount: fields.savedAmount.default(0),
  targetDate: targetDate.required(),
});

export const updateGoalSchema = Joi.object(fields)
  .min(1)
  .messages({ 'object.min': 'Send at least one field to change' });

export const addSavingsSchema = Joi.object({ amount: amountField.positive().required() });
