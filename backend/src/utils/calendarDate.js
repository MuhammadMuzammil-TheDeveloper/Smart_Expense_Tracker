// Transactions and goals belong to a calendar day, not to a moment. The API uses "YYYY-MM-DD" and the
// database stores midnight UTC, so the day is the same in every time zone.

// Returns null when the text is not a real day, such as 2026-02-30.
export const parseCalendarDate = (text) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(`${text}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && formatCalendarDate(date) === text ? date : null;
};

export const formatCalendarDate = (date) => date.toISOString().slice(0, 10);

// The current day in UTC, stored the same way.
export const getToday = () => parseCalendarDate(formatCalendarDate(new Date()));
