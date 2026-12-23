// The values are saved in the database. Keep in step with PAYMENT_METHODS in
// backend/src/models/transaction.model.js
export const paymentMethods = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'bank-transfer', label: 'Bank transfer' },
  { value: 'mobile-wallet', label: 'Mobile wallet' },
  { value: 'other', label: 'Other' },
];

export const getPaymentMethodLabel = (method) =>
  paymentMethods.find(({ value }) => value === method)?.label ?? method;
