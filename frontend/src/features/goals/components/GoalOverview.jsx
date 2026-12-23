import { Link } from 'react-router';
import GoalProgress from './GoalProgress.jsx';

const SHOWN = 2;

// The most urgent goals for the overview page. The API sorts reached goals last.
const GoalOverview = ({ goals }) => (
  <section aria-labelledby="goals-heading" className="rounded-2xl bg-surface p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="goals-heading" className="text-xl font-bold">
        Savings goals
      </h2>
      <Link to="/goals" className="text-link">
        {goals.length > 0 ? 'See all' : 'Add a goal'}
      </Link>
    </div>
    {goals.length === 0 ? (
      <p className="mt-4 text-muted">
        Set an amount and a date, and see how much to save each month.
      </p>
    ) : (
      <ul className="mt-5 grid gap-7">
        {goals.slice(0, SHOWN).map((goal) => (
          <li key={goal.id}>
            <h3 className="mb-1 font-bold wrap-anywhere">{goal.title}</h3>
            <GoalProgress goal={goal} />
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default GoalOverview;
