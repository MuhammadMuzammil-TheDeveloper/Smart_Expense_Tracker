import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

// options: [{ value, label }]
const SelectField = ({ label, options, error, ...selectProps }) => {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-note` : undefined}
          className={`h-12 w-full cursor-pointer appearance-none rounded-lg border-2 bg-surface transition-colors pr-10 pl-3 ${
            error ? 'border-over' : 'border-line hover:border-muted'
          }`}
          {...selectProps}
        >
          {options.map(({ value, label: text }) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2"
        />
      </div>
      {error && (
        <p id={`${id}-note`} className="mt-1.5 text-sm text-over">
          {error}
        </p>
      )}
    </div>
  );
};

export default SelectField;
