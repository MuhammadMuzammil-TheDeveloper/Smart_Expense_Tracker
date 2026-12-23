// The API sends and expects calendar days as "YYYY-MM-DD".

export const toDayString = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const getToday = () => toDayString(new Date());

export const getStartOfMonth = () => `${getToday().slice(0, 8)}01`;

// Built from its parts, because new Date("2026-12-23") would mean midnight UTC.
const toLocalDate = (day) => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
};

// "Today", "Yesterday", or for example "Mon, 21 Dec". Other years are written out.
export const formatDay = (day) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (day === getToday()) return 'Today';
  if (day === toDayString(yesterday)) return 'Yesterday';

  const date = toLocalDate(day);
  const isThisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: isThisYear ? undefined : 'numeric',
  });
};
