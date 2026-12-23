import { formatMonth } from '../../utils/dates.js';
import { formatMoney } from '../../utils/formatMoney.js';

// Turns the budget that reached 80% or 100% into a toast message.
// It names the month, because an expense can be dated in an earlier one.
export const toAlertToast = ({ category, month, status, percentUsed, remaining }) => {
  const budgetName = `${category.name} budget for ${formatMonth(month)}`;

  if (status === 'warning') {
    return {
      tone: 'warning',
      text: `${percentUsed}% of your ${budgetName} is used. ${formatMoney(remaining)} left.`,
    };
  }
  return {
    tone: 'exceeded',
    text:
      remaining < 0
        ? `Your ${budgetName} is exceeded by ${formatMoney(-remaining)}.`
        : `Your ${budgetName} is used up.`,
  };
};
