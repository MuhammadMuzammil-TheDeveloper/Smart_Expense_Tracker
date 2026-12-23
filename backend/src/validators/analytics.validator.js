import Joi from 'joi';
import { listMonths } from '../utils/month.js';
import { monthField } from './common.validator.js';

const MAX_MONTHS = 24;

export const analyticsSchema = Joi.object({ from: monthField, to: monthField })
  .custom((value, helpers) => {
    if (value.from > value.to) return helpers.error('range.order');
    if (listMonths(value.from, value.to).length > MAX_MONTHS) return helpers.error('range.long');
    return value;
  })
  .messages({
    'range.order': 'The first month must not be after the last month',
    'range.long': `Choose ${MAX_MONTHS} months or fewer`,
  });
