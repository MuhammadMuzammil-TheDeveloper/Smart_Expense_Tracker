import PDFDocument from 'pdfkit';
import { createReportPdf } from '../../src/services/reportPdf.service.js';
import { replaceMissingCharacters } from '../../src/utils/pdfText.js';

const doc = new PDFDocument();
doc.font('assets/fonts/Vazirmatn-Regular.ttf');

test.each([
  ['Lunch, 50% off', 'Lunch, 50% off'],
  ['Café für zwei', 'Café für zwei'],
  ['گھر کا کرایہ', 'گھر کا کرایہ'],
  ['Pizza 🍕 night', 'Pizza ? night'],
  // One family, made of several people and joiners
  ['👨‍👩‍👧 trip', '? trip'],
  ['漢字', '??'],
  ['', ''],
])('%p is printed as %p', (text, printed) =>
  expect(replaceMissingCharacters(doc, text)).toBe(printed)
);

test('a large PDF leaves time for other requests', async () => {
  const report = {
    from: '2026-01-01',
    to: '2026-12-31',
    month: null,
    summary: { income: 0, expense: 1, balance: -1 },
    expenseCategories: [],
    incomeCategories: [],
    budgets: [],
  };
  const transactions = Array.from({ length: 2000 }, (_, index) => ({
    date: '2026-06-01',
    type: 'expense',
    category: 'Food',
    amount: index + 1,
    paymentMethod: 'cash',
    note: 'A note of normal length',
  }));

  let turns = 0;
  const timer = setInterval(() => {
    turns += 1;
  }, 5);
  const pdf = await createReportPdf({ report, transactions, userName: 'Sara' });
  clearInterval(timer);

  expect(turns).toBeGreaterThan(10);
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
});
