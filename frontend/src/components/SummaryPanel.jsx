import AnimatedNumber from './AnimatedNumber.jsx';

// The most important amounts of a page: the first one large, the others beside it.
// items: [{ label, value }]. "children" appear below, across the whole panel.
const SummaryPanel = ({ items: [main, ...others], children }) => (
  <div className="brand-panel @container enter rounded-3xl p-6 shadow-card sm:p-8">
    <dl className="flex flex-wrap items-end gap-x-10 gap-y-5">
      <div className="w-full @2xl:w-auto @2xl:flex-1">
        <dt className="text-white/80">{main.label}</dt>
        <dd className="mt-1 text-4xl font-extrabold tracking-tight wrap-anywhere sm:text-5xl">
          <AnimatedNumber value={main.value} />
        </dd>
      </div>
      {others.map(({ label, value }) => (
        <div key={label} className="min-w-28">
          <dt className="text-white/80">{label}</dt>
          <dd className="mt-1 text-lg font-bold wrap-anywhere sm:text-2xl">
            <AnimatedNumber value={value} />
          </dd>
        </div>
      ))}
    </dl>
    {children}
  </div>
);

export default SummaryPanel;
