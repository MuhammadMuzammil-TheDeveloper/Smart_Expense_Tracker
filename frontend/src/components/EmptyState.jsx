// Shown where a list would be. "children" say what to do next.
const EmptyState = ({ Icon, title, children }) => (
  <div className="enter flex flex-col items-start gap-5 rounded-3xl border-2 border-dashed border-line px-6 py-9 sm:flex-row sm:px-9">
    <span className="pop grid size-14 shrink-0 place-items-center rounded-2xl bg-tint">
      <Icon aria-hidden="true" className="size-7" />
    </span>
    <div>
      <p className="text-xl font-bold">{title}</p>
      <div className="mt-1 max-w-prose text-muted">{children}</div>
    </div>
  </div>
);

export default EmptyState;
