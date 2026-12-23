import Joi from 'joi';
import { getMonthRange } from '../utils/month.js';
import { calendarDateField, monthField } from './common.validator.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_DAYS = 366;

// Either ?month=2026-12 or ?from=2026-12-01&to=2026-12-15. Both end up as { from, to }.
export const reportSchema = Joi.object({
  month: monthField.optional(),
  from: calendarDateField,
  to: calendarDateField,
})
  .xor('month', 'from')
  .and('from', 'to')
  .without('month', 'to')
  .custom(({ month, from, to }, helpers) => {
    if (month) return getMonthRange(month);
    if (from > to) return helpers.error('range.order');
    if ((to - from) / DAY_MS >= MAX_DAYS) return helpers.error('range.long');
    return { from, to };
  })
  .messages({
    'object.missing': 'Choose a month, or a start date and an end date',
    'object.xor': 'Choose either a month or a date range, not both',
    'object.without': 'Choose either a month or a date range, not both',
    'object.and': 'Choose both a start date and an end date',
    'range.order': 'The start date must not be after the end date',
    'range.long': `Choose ${MAX_DAYS} days or fewer`,
  });
