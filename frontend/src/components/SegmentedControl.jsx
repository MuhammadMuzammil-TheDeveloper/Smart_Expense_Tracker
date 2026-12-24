// A row of buttons of which one is active. The highlight slides to it.
// options: [{ value, label, count }]
const SegmentedControl = ({ label, options, value, onChange }) => {
  const activeIndex = options.findIndex((option) => option.value === value);

  return (
    <div
      role="group"
      aria-label={label}
      className="relative grid w-fit auto-cols-fr grid-flow-col rounded-xl bg-line/60 p-1"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-lg bg-surface shadow-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-settle"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {options.map(({ value: option, label: text, count }) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className="relative h-10 cursor-pointer rounded-lg px-3 font-bold whitespace-nowrap text-muted transition-colors hover:text-ink aria-pressed:text-ink sm:px-5"
        >
          {text}
          {count !== undefined && <span className="ml-2 font-normal">{count}</span>}
        </button>
      ))}
    </div>
  );
};

export default SegmentedControl;
