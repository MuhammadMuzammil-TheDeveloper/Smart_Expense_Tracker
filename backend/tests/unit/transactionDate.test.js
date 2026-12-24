import { jest } from '@jest/globals';
import { createTransactionSchema } from '../../src/validators/transaction.validator.js';

const accepts = (now, date) => {
  jest.useFakeTimers({ now: new Date(now) });
  const { error } = createTransactionSchema.validate({ categoryId: 'a'.repeat(24), amount: 1, date });
  jest.useRealTimers();
  return !error;
};

test.each([
  ['2026-12-24T09:59:00Z', '2026-12-24', true],
  ['2026-12-24T09:59:00Z', '2026-12-25', false],
  // It is midnight on Kiritimati, the first place to reach the 25th.
  ['2026-12-24T10:00:00Z', '2026-12-25', true],
  ['2026-12-24T23:59:00Z', '2026-12-26', false],
])('at %s the date %s is accepted: %s', (now, date, expected) =>
  expect(accepts(now, date)).toBe(expected)
);
