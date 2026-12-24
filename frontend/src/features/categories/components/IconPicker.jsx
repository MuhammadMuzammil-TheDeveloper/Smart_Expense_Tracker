import { categoryIcons } from '../categoryIcons.js';
import CategoryIcon from './CategoryIcon.jsx';

// Radio buttons drawn as icons, so arrow keys work and the form submits the choice as "icon".
const IconPicker = ({ defaultValue }) => (
  <fieldset>
    <legend className="font-bold">Icon</legend>
    <div className="mt-1.5 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2">
      {Object.entries(categoryIcons).map(([name, { label }]) => (
        <label
          key={name}
          title={label}
          className="grid h-11 cursor-pointer place-items-center rounded-md border-2 border-line bg-surface transition duration-200 ease-settle hover:border-muted motion-safe:has-checked:scale-108 has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
        >
          <input
            type="radio"
            name="icon"
            value={name}
            defaultChecked={name === defaultValue}
            aria-label={label}
            className="sr-only"
          />
          <CategoryIcon name={name} />
        </label>
      ))}
    </div>
  </fieldset>
);

export default IconPicker;
