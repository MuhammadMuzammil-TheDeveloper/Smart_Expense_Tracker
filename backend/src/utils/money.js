// The largest amount the application accepts.
export const MAX_AMOUNT = 999_999_999.99;

// Adding many decimals leaves tiny errors such as 0.30000000000000004.
export const roundMoney = (amount) => Math.round(amount * 100) / 100;

// Whole paisa, for exact comparisons.
export const toPaisa = (amount) => Math.round(amount * 100);
