import { useId } from 'react';

const ChartCard = ({ title, note, children }) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="card card-flat enter">
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      {note && <p className="mt-1 text-muted">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
};

export default ChartCard;
