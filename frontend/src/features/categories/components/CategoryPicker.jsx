import { useId } from 'react';
import CategoryIcon from './CategoryIcon.jsx';

// Radio buttons drawn as chips. The form submits the choice as "categoryId".
const CategoryPicker = ({ categories, defaultValue, error }) => {
  const errorId = useId();

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="font-bold">Category</legend>
      <div className="mt-1.5 flex max-h-44 flex-wrap gap-2 overflow-y-auto p-1 -m-1">
        {categories.map(({ id, name, icon }) => (
          <label
            key={id}
            className="relative flex min-h-10 cursor-pointer items-center gap-2 rounded-full border-2 border-line bg-surface px-3.5 py-1 transition duration-200 ease-settle hover:border-muted has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary motion-safe:active:scale-95 has-focus-visible:outline-3 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name="categoryId"
              value={id}
              defaultChecked={id === defaultValue}
              required
              className="absolute inset-0 -z-10 opacity-0"
            />
            <CategoryIcon name={icon} className="size-4 shrink-0" />
            <span className="wrap-anywhere">{name}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-over">
          {error}
        </p>
      )}
    </fieldset>
  );
};

export default CategoryPicker;
