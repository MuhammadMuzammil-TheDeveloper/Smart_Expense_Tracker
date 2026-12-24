import Joi from 'joi';
import { CATEGORY_TYPES } from '../models/category.model.js';
import { PAYMENT_METHODS } from '../models/transaction.model.js';
import { amountField, calendarDateField, categoryIdField } from './common.validator.js';

// The first place on Earth to reach a new day is 14 hours ahead of UTC.
const MAX_AHEAD_MS = 14 * 60 * 60 * 1000;

const transactionDate = calendarDateField
  .custom((value, helpers) => {
    // Users east of UTC reach their next day before the server does.
    if (value.getTime() > Date.now() + MAX_AHEAD_MS) return helpers.error('date.future');
    if (value.getUTCFullYear() < 2000) return helpers.error('date.past');
    return value;
  })
  .messages({
    'date.future': 'Date cannot be in the future',
    'date.past': 'Date is too far in the past',
  });

const note = Joi.string()
  .trim()
  .max(200)
  .allow('')
  .messages({ 'string.max': 'Note must be 200 characters or fewer' });

const paymentMethod = Joi.string()
  .valid(...PAYMENT_METHODS)
  .messages({ 'any.only': 'Choose one of the payment methods' });

const fields = {
  categoryId: categoryIdField,
  amount: amountField.positive(),
  date: transactionDate,
  note,
  paymentMethod,
};

// The type is not accepted here, because it follows from the category.
export const createTransactionSchema = Joi.object({
  ...fields,
  categoryId: categoryIdField.required(),
  amount: fields.amount.required(),
  date: transactionDate.required(),
});

export const updateTransactionSchema = Joi.object(fields)
  .min(1)
  .messages({ 'object.min': 'Send at least one field to change' });

export const listTransactionsSchema = Joi.object({
  type: Joi.string().valid(...CATEGORY_TYPES),
  categoryId: categoryIdField,
  paymentMethod,
  from: calendarDateField,
  to: calendarDateField,
  minAmount: amountField.min(0),
  maxAmount: amountField.min(0),
  // MongoDB cannot search for a null character.
  search: Joi.string().trim().replace(/\0/g, '').max(100).allow(''),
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
