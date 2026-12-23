// A budget month is written "YYYY-MM".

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
