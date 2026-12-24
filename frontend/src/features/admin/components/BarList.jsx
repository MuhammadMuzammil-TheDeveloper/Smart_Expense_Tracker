import { useId } from 'react';

// A list of counts, each with a bar. items: [{ id, label, count }]
const BarList = ({ title, note, emptyText, items }) => {
  const titleId = useId();
  const largest = Math.max(...items.map(({ count }) => count), 1);

  return (
    <section aria-labelledby={titleId} className="min-w-0 rounded-2xl bg-surface p-5 sm:p-7">
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      <p className="mt-1 text-muted">{note}</p>
      {items.length === 0 ? (
        <p className="mt-5">{emptyText}</p>
      ) : (
        <ul className="mt-5 grid gap-4">
          {items.map(({ id, label, count }) => (
            <li key={id}>
              <div className="flex justify-between gap-4">
                <span className="min-w-0 wrap-anywhere">{label}</span>
                <strong>{count.toLocaleString('en')}</strong>
              </div>
              <div
                aria-hidden="true"
                className="mt-1.5 h-3 rounded-r-sm bg-slice-1"
                style={{ width: `${(count / largest) * 100}%` }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default BarList;
