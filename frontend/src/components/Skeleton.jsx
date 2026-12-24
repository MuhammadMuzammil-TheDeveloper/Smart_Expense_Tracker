// Grey shapes in place of content that is still loading. className sets the height of each.
const Skeleton = ({ label, count = 1, className = 'h-40', gridClassName = 'grid gap-4' }) => (
  <div role="status">
    <span className="sr-only">{label}</span>
    <div aria-hidden="true" className={gridClassName}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={`skeleton rounded-2xl ${className}`} />
      ))}
    </div>
  </div>
);

export default Skeleton;
