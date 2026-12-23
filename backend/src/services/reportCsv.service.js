import { Parser } from '@json2csv/plainjs';

// Excel runs a cell that starts with one of these characters as a formula.
// An apostrophe in front makes it plain text.
const toSafeText = (text) => (/^\s*[=+\-@]/.test(text) ? `'${text}` : text);

const parser = new Parser({
  // Tells Excel that the file is UTF-8, so Urdu and other scripts are shown correctly.
  withBOM: true,
  eol: '\r\n',
  fields: [
    { label: 'Date', value: 'date' },
    { label: 'Type', value: 'type' },
    { label: 'Category', value: ({ category }) => toSafeText(category) },
    { label: 'Amount', value: 'amount' },
    { label: 'Payment method', value: 'paymentMethod' },
    { label: 'Note', value: ({ note }) => toSafeText(note) },
  ],
});

// One row per transaction, ready for a spreadsheet.
export const createReportCsv = ({ transactions }) => parser.parse(transactions);
