import {
  BellRing,
  ChartNoAxesColumn,
  FileDown,
  ReceiptText,
  Shapes,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { Link } from 'react-router';
import BudgetDemo from '../components/BudgetDemo.jsx';
import MonthStory from '../components/MonthStory.jsx';
import { useAuth } from '../features/auth/hooks/useAuth.js';

const features = [
  {
    Icon: ReceiptText,
    hue: 245,
    title: 'Income and expenses',
    description: 'Record each amount in seconds, then search and filter.',
  },
  {
    Icon: ShieldCheck,
    hue: 170,
    title: 'A private account',
    description: 'Only you can see your records. No bank access is needed.',
  },
  {
    Icon: Shapes,
    hue: 295,
    title: 'Your own categories',
    description: 'Start with the common ones and add what fits your life.',
  },
  {
    Icon: BellRing,
    hue: 55,
    title: 'Budgets with alerts',
    description: 'Hear about it at 80% of a limit and again at 100%.',
  },
  {
    Icon: Target,
    hue: 340,
    title: 'Savings goals',
    description: 'Set an amount and a date, and see what to save each month.',
  },
  {
    Icon: ChartNoAxesColumn,
    hue: 220,
    title: 'Charts',
    description: 'See monthly trends and where your money goes.',
  },
  {
    Icon: FileDown,
    hue: 10,
    title: 'Reports',
    description: 'Download any month or date range as a PDF or CSV file.',
  },
];

const HomePage = () => {
  const { user } = useAuth();

  return (
    <>
      <section className="grid items-start gap-12 pt-8 pb-20 sm:pt-14 lg:grid-cols-2 lg:gap-16 lg:pb-28">
        <div className="enter lg:pt-20">
          <h1 className="text-5xl leading-[1.02] font-display font-extrabold tracking-tight text-balance sm:text-6xl xl:text-7xl">
            Know you are near the limit before you cross it
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Smart Expense Tracker compares what you spend with the budget you set, and alerts you
            while there is still time to adjust.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <Link to="/overview" viewTransition className="button-primary">
                Open your overview
              </Link>
            ) : (
              <>
                <Link to="/register" viewTransition className="button-primary">
                  Create an account
                </Link>
                <Link to="/login" viewTransition className="button-secondary">
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="enter" style={{ '--i': 3 }}>
          <BudgetDemo />
        </div>
      </section>

      <MonthStory />

      <section className="pt-20">
        <h2 className="text-3xl font-display font-extrabold tracking-tight sm:text-4xl">What you can do</h2>
        <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ Icon, hue, title, description }) => (
            <li key={title} className="card stand-up flex gap-4">
              <span
                style={{ '--hue': hue }}
                className="category-tile grid size-12 shrink-0 place-items-center rounded-xl"
              >
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default HomePage;
