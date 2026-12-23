const wholeFormatter = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 });
const decimalFormatter = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// 12500 -> "Rs 12,500" and 650.5 -> "Rs 650.50". A negative amount gets its minus sign in front.
// The non-breaking space keeps the amount on one line.
export const formatMoney = (amount) => {
  const formatter = Number.isInteger(amount) ? wholeFormatter : decimalFormatter;
  return `${amount < 0 ? '−' : ''}Rs\u00a0${formatter.format(Math.abs(amount))}`;
};
