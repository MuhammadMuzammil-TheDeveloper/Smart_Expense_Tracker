import Joi from 'joi';
import { CATEGORY_TYPES } from '../models/category.model.js';
import { PAYMENT_METHODS } from '../models/transaction.model.js';
import { parseCalendarDate } from '../utils/calendarDate.js';

const MAX_AMOUNT = 999_999_999.99;
const DAY_MS = 24 * 60 * 60 * 1000;

const categoryId = Joi.string().hex().length(24).messages({
  'any.required': 'Choose a category',
  'string.empty': 'Choose a category',
  'string.hex': 'Choose a category',
  'string.length': 'Choose a category',
});

const amount = Joi.number()
  .max(MAX_AMOUNT)
  .custom((value, helpers) =>
    Number(value.toFixed(2)) === value ? value : helpers.error('number.precision')
  )
  .messages({
    'any.required': 'Enter an amount',
    'number.base': 'Enter an amount',
    'number.positive': 'Amount must be more than 0',
    'number.max': 'Amount is too large',
    'number.unsafe': 'Amount is too large',
    'number.precision': 'Amount can have at most 2 decimals',
  });

// Turns "2026-12-23" into a Date.
const calendarDate = Joi.string()
  .custom((value, helpers) => parseCalendarDate(value) ?? helpers.error('date.day'))
  .messages({
    'any.required': 'Choose a date',
    'string.empty': 'Choose a date',
    'date.day': 'Date must be a real day in the form YYYY-MM-DD',
    'date.future': 'Date cannot be in the future',
    'date.past': 'Date is too far in the past',
  });

const transactionDate = calendarDate.custom((value, helpers) => {
  // One day of tolerance: users east of UTC reach their next day before the server does.
  if (value.getTime() > Date.now() + DAY_MS) return helpers.error('date.future');
  if (value.getUTCFullYear() < 2000) return helpers.error('date.past');
  return value;
});

const note = Joi.string()
  .trim()
  .max(200)
  .allow('')
  .messages({ 'string.max': 'Note must be 200 characters or fewer' });

const paymentMethod = Joi.string()
  .valid(...PAYMENT_METHODS)
  .messages({ 'any.only': 'Choose one of the payment methods' });

const fields = { categoryId, amount: amount.positive(), date: transactionDate, note, paymentMethod };

// The type is not accepted here, because it follows from the category.
export const createTransactionSchema = Joi.object({
  ...fields,
  categoryId: categoryId.required(),
  amount: fields.amount.required(),
  date: transactionDate.required(),
});

export const updateTransactionSchema = Joi.object(fields)
  .min(1)
  .messages({ 'object.min': 'Send at least one field to change' });

export const listTransactionsSchema = Joi.object({
  type: Joi.string().valid(...CATEGORY_TYPES),
  categoryId,
  paymentMethod,
  from: calendarDate,
  to: calendarDate,
  minAmount: amount.min(0),
  maxAmount: amount.min(0),
  search: Joi.string().trim().max(100).allow(''),
  sort: Joi.string().valid('newest', 'oldest', 'highest', 'lowest').default('newest'),
  page: Joi.number().integer().min(1).max(100_000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
})
  .custom((value, helpers) => {
    if (value.from && value.to && value.from > value.to) return helpers.error('range.date');
    if (value.minAmount > value.maxAmount) return helpers.error('range.amount');
    return value;
  })
  .messages({
    'range.date': 'The start date must not be after the end date',
    'range.amount': 'The lowest amount must not be more than the highest amount',
  });
