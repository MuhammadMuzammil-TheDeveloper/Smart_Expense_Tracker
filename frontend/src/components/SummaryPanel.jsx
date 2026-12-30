import AnimatedNumber from './AnimatedNumber.jsx';

// The most important amounts of a page: the first one large, the others beside it.
// items: [{ label, value }]. "aside" is a picture next to them, "children" appear below.
const SummaryPanel = ({ items: [main, ...others], aside, children }) => (
  <div className="brand-panel @container enter overflow-hidden rounded-4xl p-6 shadow-card sm:p-8">
    <div className={aside ? 'grid items-center gap-x-8 @2xl:grid-cols-[1fr_15rem]' : ''}>
      <dl className="flex flex-wrap items-end gap-x-10 gap-y-5">
        <div className={aside ? 'w-full' : 'w-full @2xl:w-auto @2xl:flex-1'}>
          <dt className="text-white/90">{main.label}</dt>
          <dd className="mt-1 font-display text-5xl font-extrabold tracking-tight wrap-anywhere sm:text-6xl">
            <AnimatedNumber value={main.value} />
          </dd>
        </div>
        {others.map(({ label, value }) => (
          <div key={label} className="min-w-28">
            <dt className="text-white/90">{label}</dt>
            <dd className="mt-1 font-display text-xl font-bold wrap-anywhere sm:text-3xl">
              <AnimatedNumber value={value} />
            </dd>
          </div>
        ))}
      </dl>
      {aside}
    </div>
    {children}
  </div>
);

export default SummaryPanel;
