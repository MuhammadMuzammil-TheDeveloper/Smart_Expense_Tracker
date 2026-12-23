// A row of buttons of which one is active. options: [{ value, label, count }]
const SegmentedControl = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="flex w-fit rounded-lg bg-line/60 p-1">
    {options.map(({ value: option, label: text, count }) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        onClick={() => onChange(option)}
        className="h-10 cursor-pointer rounded-md px-4 font-bold text-muted hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink sm:px-5"
      >
        {text}
        {count !== undefined && <span className="ml-2 font-normal">{count}</span>}
      </button>
    ))}
  </div>
);

export default SegmentedControl;
