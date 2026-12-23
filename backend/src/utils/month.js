// A month is written "YYYY-MM".

export const getMonthOfDate = (date) => date.toISOString().slice(0, 7);

// First and last day of the month, matching how transaction dates are stored (midnight UTC).
export const getMonthRange = (month) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return {
    from: new Date(Date.UTC(year, monthNumber - 1, 1)),
    // Day 0 of the next month is the last day of this one.
    to: new Date(Date.UTC(year, monthNumber, 0)),
  };
};

export const getPreviousMonth = (month) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return getMonthOfDate(new Date(Date.UTC(year, monthNumber - 2, 1)));
};

// ["2026-11", "2026-12", "2027-01"], both ends included
export const listMonths = (from, to) => {
  const [year, monthNumber] = from.split('-').map(Number);
  const [lastYear, lastMonthNumber] = to.split('-').map(Number);
  const count = (lastYear - year) * 12 + (lastMonthNumber - monthNumber) + 1;
  return Array.from({ length: count }, (_, index) =>
    getMonthOfDate(new Date(Date.UTC(year, monthNumber - 1 + index, 1)))
  );
};
