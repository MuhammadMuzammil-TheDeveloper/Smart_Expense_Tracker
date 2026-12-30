import Scene3D from './Scene3D.jsx';

const EMPTY_JAR = [{ percent: 0, status: 'goal' }];

// Shown where a list would be: an empty jar. "children" say what to do next.
const EmptyState = ({ Icon, title, children }) => (
  <div className="enter grid items-center gap-x-8 rounded-4xl bg-surface p-6 shadow-card sm:grid-cols-[1fr_13rem] sm:px-9">
    <div>
      <p className="flex items-center gap-3 font-display text-2xl font-bold">
        <Icon aria-hidden="true" className="size-7 shrink-0" />
        {title}
      </p>
      <div className="mt-2 max-w-prose text-muted">{children}</div>
    </div>
    <Scene3D name="jars" data={EMPTY_JAR} className="h-52" />
  </div>
);

export default EmptyState;
