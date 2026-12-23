import Joi from 'joi';
import { parseCalendarDate } from '../utils/calendarDate.js';
import { MAX_AMOUNT } from '../utils/money.js';

// For routes such as /categories/:id
export const idParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required().label('Id').messages({
    'string.hex': 'Id is not valid',
    'string.length': 'Id is not valid',
  }),
});

export const categoryIdField = Joi.string().hex().length(24).messages({
  'any.required': 'Choose a category',
  'string.empty': 'Choose a category',
  'string.hex': 'Choose a category',
  'string.length': 'Choose a category',
});

export const monthField = Joi.string()
  .pattern(/^20\d{2}-(0[1-9]|1[0-2])$/)
  .required()
  .messages({
    'any.required': 'Choose a month',
    'string.empty': 'Choose a month',
    'string.pattern.base': 'Month must be in the form YYYY-MM',
  });

// Turns "2026-12-23" into a Date.
export const calendarDateField = Joi.string()
  .custom((value, helpers) => parseCalendarDate(value) ?? helpers.error('date.day'))
  .messages({
    'any.required': 'Choose a date',
    'string.empty': 'Choose a date',
    'date.day': 'Date must be a real day in the form YYYY-MM-DD',
  });

// An amount of money. Add .positive() or .min(0) for the lower limit.
export const amountField = Joi.number()
  .max(MAX_AMOUNT)
  .custom((value, helpers) =>
    Number(value.toFixed(2)) === value ? value : helpers.error('number.precision')
  )
  .messages({
    'any.required': 'Enter an amount',
    'number.base': 'Enter an amount',
    'number.positive': 'Amount must be more than 0',
    'number.min': 'Amount cannot be negative',
    'number.max': 'Amount is too large',
    'number.unsafe': 'Amount is too large',
    'number.precision': 'Amount can have at most 2 decimals',
  });
