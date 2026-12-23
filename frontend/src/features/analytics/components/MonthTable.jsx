import { formatMonth } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';

// The numbers behind the monthly charts, for reading exact values and for screen readers.
const MonthTable = ({ months }) => (
  <details className="mt-4">
    <summary className="w-fit cursor-pointer font-bold underline underline-offset-4">
      Show as table
    </summary>
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-right whitespace-nowrap">
        <thead className="text-sm text-muted">
          <tr>
            <th scope="col" className="py-2 pr-4 text-left font-normal">
              Month
            </th>
            {['Income', 'Expenses', 'Balance'].map((heading) => (
              <th key={heading} scope="col" className="py-2 pl-4 font-normal">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {months.map(({ month, income, expense, balance }) => (
            <tr key={month} className="border-t border-line">
              <th scope="row" className="py-2 pr-4 text-left">
                {formatMonth(month)}
              </th>
              <td className="py-2 pl-4">{formatMoney(income)}</td>
              <td className="py-2 pl-4">{formatMoney(expense)}</td>
              <td className="py-2 pl-4">{formatMoney(balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);

export default MonthTable;
