import { Search, SlidersHorizontal } from 'lucide-react';
import { useId, useState } from 'react';
import FormField from '../../../components/FormField.jsx';
import SegmentedControl from '../../../components/SegmentedControl.jsx';
import SelectField from '../../../components/SelectField.jsx';
import { useDebouncedInput } from '../../../hooks/useDebouncedInput.js';
import { paymentMethods } from '../paymentMethods.js';

const typeOptions = [
  { value: '', label: 'All' },
  { value: 'expense', label: 'Expenses' },
  { value: 'income', label: 'Income' },
];

const sortOptions = [
  { value: '', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest', label: 'Highest amount' },
  { value: 'lowest', label: 'Lowest amount' },
];

// The filters inside the panel. The button shows how many of them are active.
const PANEL_FILTERS = ['categoryId', 'paymentMethod', 'from', 'to', 'minAmount', 'maxAmount'];

const getCategoryOptions = (categories, type) => {
  const isMixed = !type;
  return (categories ?? [])
    .filter((category) => isMixed || category.type === type)
    .map(({ id, name, type: categoryType }) => ({
      value: id,
      // "Other" exists for both types, so name the type when both are listed.
      label: isMixed && categoryType === 'income' ? `${name} (income)` : name,
    }));
};

// filters: URLSearchParams. onChange receives the changed values, e.g. { type: 'income' }.
const TransactionFilters = ({ filters, categories, onChange }) => {
  const panelId = useId();
  const get = (name) => filters.get(name) ?? '';
  const activeCount = PANEL_FILTERS.filter(get).length;
  const [isOpen, setIsOpen] = useState(activeCount > 0);

  const searchInput = useDebouncedInput(get('search'), (search) => onChange({ search }));
  const minInput = useDebouncedInput(get('minAmount'), (minAmount) => onChange({ minAmount }));
  const maxInput = useDebouncedInput(get('maxAmount'), (maxAmount) => onChange({ maxAmount }));

  const changeWith = (name) => (event) => onChange({ [name]: event.target.value });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl
          label="Transaction type"
          options={typeOptions}
          value={get('type')}
          // A category belongs to one type, so the chosen one would no longer match.
          onChange={(type) => onChange({ type, categoryId: '' })}
        />
        <div className="relative min-w-48 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            {...searchInput}
            maxLength={100}
            placeholder="Search notes and categories"
            aria-label="Search notes and categories"
            className="h-12 w-full rounded-xl bg-surface pr-3 pl-11 shadow-card placeholder:text-muted"
          />
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen(!isOpen)}
          className="button-secondary px-4"
        >
          <SlidersHorizontal aria-hidden="true" className="size-5" />
          Filters
          {activeCount > 0 && (
            <span className="grid size-6 place-items-center rounded-full bg-primary text-sm text-on-primary">
              {activeCount}
              <span className="sr-only"> active</span>
            </span>
          )}
        </button>
      </div>

      <div
        id={panelId}
        className={`gap-4 rounded-2xl border-2 border-line p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4 ${
          isOpen ? 'enter grid' : 'hidden'
        }`}
      >
        <SelectField
          label="Category"
          value={get('categoryId')}
          onChange={changeWith('categoryId')}
          options={[
            { value: '', label: 'All categories' },
            ...getCategoryOptions(categories, get('type')),
          ]}
        />
        <SelectField
          label="Payment method"
          value={get('paymentMethod')}
          onChange={changeWith('paymentMethod')}
          options={[{ value: '', label: 'All methods' }, ...paymentMethods]}
        />
        <FormField
          label="From"
          type="date"
          required={false}
          value={get('from')}
          onChange={changeWith('from')}
        />
        <FormField
          label="To"
          type="date"
          required={false}
          value={get('to')}
          onChange={changeWith('to')}
        />
        <FormField
          label="Lowest amount (Rs)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          required={false}
          {...minInput}
        />
        <FormField
          label="Highest amount (Rs)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          required={false}
          {...maxInput}
        />
        <SelectField
          label="Sort by"
          value={get('sort')}
          onChange={changeWith('sort')}
          options={sortOptions}
        />
      </div>
    </div>
  );
};

export default TransactionFilters;
