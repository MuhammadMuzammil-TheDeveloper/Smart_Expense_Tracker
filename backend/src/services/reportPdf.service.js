import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { drawText, getTextHeight, replaceMissingCharacters } from '../utils/pdfText.js';

// The fonts built into PDF have only Latin letters. Vazirmatn also has all Urdu letters.
// Vercel copies only files whose whole path is written out like this.
const REGULAR = fileURLToPath(new URL('../../assets/fonts/Vazirmatn-Regular.ttf', import.meta.url));
const BOLD = fileURLToPath(new URL('../../assets/fonts/Vazirmatn-Bold.ttf', import.meta.url));

const COLORS = {
  brand: '#0f3b3a',
  ink: '#122a29',
  muted: '#55696a',
  line: '#d5dfdc',
  bar: '#c2408a',
};
const MARGIN = 48;
const FOOTER_HEIGHT = 30;
const ROW_PADDING = 5;
const TEXT_SIZE = 9;
// How long the PDF may keep the server busy before other requests get a turn.
const MAX_BUSY_MS = 25;

const moneyFormatter = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const formatMoney = (amount) =>
  `${amount < 0 ? '−' : ''}Rs\u00a0${moneyFormatter.format(Math.abs(amount))}`;

// day: "2026-12-23", options as for Intl.DateTimeFormat
const formatDate = (day, options) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
const formatLongDate = (day) => formatDate(day, { dateStyle: 'long' });

const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

const getContentWidth = (doc) => doc.page.width - 2 * MARGIN;
const getBottom = (doc) => doc.page.height - MARGIN - FOOTER_HEIGHT;

const drawHeader = (doc, { from, to, month }, userName) => {
  doc.rect(0, 0, doc.page.width, 122).fill(COLORS.brand);
  doc.fillColor('#ffffff').font(REGULAR).fontSize(10).text('Smart Expense Tracker', MARGIN, 28);
  doc
    .font(BOLD)
    .fontSize(20)
    .text(month ? formatDate(from, { month: 'long', year: 'numeric' }) : 'Date range report');
  doc
    .font(REGULAR)
    .fontSize(10)
    .text(`${formatLongDate(from)} to ${formatLongDate(to)}`);
  drawText(doc, `Prepared for ${userName}`, MARGIN, doc.y, { width: getContentWidth(doc) });
  doc.y = 146;
};

const drawTotals = (doc, { income, expense, balance }) => {
  const top = doc.y;
  const width = getContentWidth(doc) / 3;
  const totals = [
    ['Income', income],
    ['Expenses', expense],
    ['Balance', balance],
  ];
  totals.forEach(([label, amount], index) => {
    const x = MARGIN + index * width;
    doc.fillColor(COLORS.muted).font(REGULAR).fontSize(10).text(label, x, top);
    doc.fillColor(COLORS.ink).font(BOLD).fontSize(13).text(formatMoney(amount), x, top + 16, { width });
  });
  doc.y = top + 44;
};

const drawHeading = (doc, text) => {
  // A heading must not stand alone at the end of a page.
  if (doc.y + 90 > getBottom(doc)) doc.addPage();
  doc.y += 14;
  doc.fillColor(COLORS.ink).font(BOLD).fontSize(13).text(text, MARGIN);
  doc.y += 6;
};

const letOthersRun = () => new Promise((resolveTurn) => setImmediate(resolveTurn));

// Draws a table that continues on the next page, with its headings repeated.
// columns: [{ label, width, align, wraps, getText(row) }], or with getShare(row) instead of getText
// for a bar. "wraps" marks text that can need several lines.
const drawTable = async (doc, columns, rows) => {
  const drawLine = (color) =>
    doc
      .moveTo(MARGIN, doc.y)
      .lineTo(MARGIN + getContentWidth(doc), doc.y)
      .lineWidth(0.5)
      .strokeColor(color)
      .stroke();

  const drawCells = (getText) => {
    const top = doc.y + ROW_PADDING;
    let x = MARGIN;
    let height = 0;
    for (const { width, align = 'left', ...column } of columns) {
      const text = getText(column);
      if (text) {
        // The space on the right keeps neighbouring columns apart.
        drawText(doc, text, x, top, { width: align === 'right' ? width : width - 10, align });
        height = Math.max(height, doc.y - top);
      }
      x += width;
    }
    doc.y = top + height + ROW_PADDING;
    return top;
  };

  const drawHeadings = () => {
    doc.font(REGULAR).fontSize(TEXT_SIZE).fillColor(COLORS.muted);
    drawCells(({ label }) => label);
    drawLine(COLORS.muted);
    doc.fillColor(COLORS.ink);
  };

  const getRowHeight = (row) =>
    2 * ROW_PADDING +
    Math.max(
      ...columns
        .filter(({ wraps }) => wraps)
        .map(({ width, getText }) => getTextHeight(doc, getText(row) || ' ', width - 10))
    );

  drawHeadings();
  let busySince = performance.now();
  for (const row of rows) {
    if (performance.now() - busySince > MAX_BUSY_MS) {
      await letOthersRun();
      busySince = performance.now();
    }
    if (doc.y + getRowHeight(row) > getBottom(doc)) {
      doc.addPage();
      drawHeadings();
    }

    const top = drawCells(({ getText }) => getText?.(row));
    let x = MARGIN;
    for (const { width, getShare } of columns) {
      if (getShare) {
        doc.rect(x, top + 2, Math.max(1, (width - 10) * getShare(row)), 7).fill(COLORS.bar);
        doc.fillColor(COLORS.ink);
      }
      x += width;
    }
    drawLine(COLORS.line);
  }
};

const nameColumn = { label: 'Category', width: 150, wraps: true, getText: ({ name }) => name };
const amountColumn = {
  label: 'Amount',
  width: 110,
  align: 'right',
  getText: ({ amount }) => formatMoney(amount),
};
const percentColumn = {
  label: 'Share',
  width: 49,
  align: 'right',
  getText: ({ percent }) => `${percent}%`,
};

const drawExpenses = async (doc, categories) => {
  if (categories.length === 0) return;
  const largest = categories[0].amount;
  drawHeading(doc, 'Spending by category');
  await drawTable(
    doc,
    [
      nameColumn,
      { label: '', width: 190, getShare: ({ amount }) => amount / largest },
      amountColumn,
      percentColumn,
    ],
    categories
  );
};

const drawIncome = async (doc, categories) => {
  if (categories.length === 0) return;
  drawHeading(doc, 'Income by category');
  await drawTable(doc, [{ ...nameColumn, width: 340 }, amountColumn, percentColumn], categories);
};

const drawBudgets = async (doc, budgets) => {
  if (budgets.length === 0) return;
  drawHeading(doc, 'Budgets');
  await drawTable(
    doc,
    [
      { ...nameColumn, width: 139 },
      { label: 'Limit', width: 120, align: 'right', getText: (row) => formatMoney(row.limitAmount) },
      { label: 'Spent', width: 120, align: 'right', getText: (row) => formatMoney(row.spent) },
      { label: 'Left', width: 120, align: 'right', getText: (row) => formatMoney(row.remaining) },
    ],
    budgets
  );
};

const drawTransactions = async (doc, transactions) => {
  drawHeading(doc, 'Transactions');
  if (transactions.length === 0) {
    doc.fillColor(COLORS.muted).font(REGULAR).fontSize(10).text('Nothing recorded in this period.');
    return;
  }
  await drawTable(
    doc,
    [
      {
        label: 'Date',
        width: 72,
        getText: ({ date }) =>
          formatDate(date, { day: '2-digit', month: 'short', year: 'numeric' }),
      },
      { label: 'Category', width: 100, wraps: true, getText: ({ category }) => category },
      { label: 'Note', width: 147, wraps: true, getText: ({ note }) => note },
      { label: 'Paid by', width: 60, getText: (row) => capitalize(row.paymentMethod) },
      {
        // A plus sign marks income, so the columns stay few.
        label: 'Amount',
        width: 120,
        align: 'right',
        getText: ({ type, amount }) => `${type === 'income' ? '+' : ''}${formatMoney(amount)}`,
      },
    ],
    transactions
  );
};

const drawPageNumbers = (doc) => {
  const { count } = doc.bufferedPageRange();
  for (let index = 0; index < count; index += 1) {
    doc.switchToPage(index);
    // Text below the margin would otherwise start a new page.
    doc.page.margins.bottom = 0;
    doc
      .fillColor(COLORS.muted)
      .font(REGULAR)
      .fontSize(8)
      .text(`Page ${index + 1} of ${count}`, MARGIN, doc.page.height - MARGIN, {
        width: getContentWidth(doc),
        align: 'right',
      });
  }
};

// The transactions with texts that the font can show. Others would leave empty gaps.
const toPrintable = (doc, transactions) =>
  transactions.map((transaction) => ({
    ...transaction,
    category: replaceMissingCharacters(doc, transaction.category),
    note: replaceMissingCharacters(doc, transaction.note),
  }));

const collect = (doc) =>
  new Promise((resolveFile, reject) => {
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolveFile(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

// Resolves to the finished file as a Buffer.
export const createReportPdf = async ({ report, transactions, userName }) => {
  const doc = new PDFDocument({
    size: 'A4',
    margin: MARGIN,
    bufferPages: true,
    info: { Title: `Expense report, ${report.from} to ${report.to}`, Author: userName },
  });
  const file = collect(doc);
  doc.font(REGULAR);
  const printable = (categories) =>
    categories.map((row) => ({ ...row, name: replaceMissingCharacters(doc, row.name) }));

  drawHeader(doc, report, replaceMissingCharacters(doc, userName));
  drawTotals(doc, report.summary);
  await drawExpenses(doc, printable(report.expenseCategories));
  await drawIncome(doc, printable(report.incomeCategories));
  await drawBudgets(
    doc,
    report.budgets.map((row) => ({
      ...row,
      name: replaceMissingCharacters(doc, row.category?.name ?? 'Deleted category'),
    }))
  );
  await drawTransactions(doc, toPrintable(doc, transactions));
  drawPageNumbers(doc);
  doc.end();
  return file;
};
