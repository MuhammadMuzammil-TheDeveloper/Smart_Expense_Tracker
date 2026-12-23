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
import { useAuth } from '../features/auth/hooks/useAuth.js';

// Move an entry from "next" to "now" when its module is finished.
const featureGroups = [
  {
    title: 'Ready to use',
    features: [
      {
        Icon: ReceiptText,
        title: 'Income and expenses',
        description: 'Record each amount in seconds, then search and filter.',
      },
      {
        Icon: ShieldCheck,
        title: 'A private account',
        description: 'Only you can see your records. No bank access is needed.',
      },
      {
        Icon: Shapes,
        title: 'Your own categories',
        description: 'Start with the common ones and add what fits your life.',
      },
      {
        Icon: BellRing,
        title: 'Budgets with alerts',
        description: 'Hear about it at 80% of a limit and again at 100%.',
      },
      {
        Icon: Target,
        title: 'Savings goals',
        description: 'Set an amount and a date, and see what to save each month.',
      },
    ],
  },
  {
    title: 'Coming next',
    features: [
      {
        Icon: ChartNoAxesColumn,
        title: 'Charts',
        description: 'See monthly trends and where your money goes.',
      },
      {
        Icon: FileDown,
        title: 'Monthly reports',
        description: 'Download any month as a PDF or CSV file.',
      },
    ],
  },
];

const HomePage = () => {
  const { user } = useAuth();

  return (
    <>
      <section className="grid items-center gap-12 pt-8 pb-20 sm:pt-14 lg:grid-cols-2 lg:gap-16 lg:pb-28">
        <div>
          <h1 className="text-5xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl xl:text-7xl">
            Know you are near the limit before you cross it
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Smart Expense Tracker compares what you spend with the budget you set, and alerts you
            while there is still time to adjust.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <Link to="/overview" className="button-primary">
                Open your overview
              </Link>
            ) : (
              <>
                <Link to="/register" className="button-primary">
                  Create an account
                </Link>
                <Link to="/login" className="button-secondary">
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
        <BudgetDemo />
      </section>

      <div className="grid gap-14 border-t border-line pt-14 lg:grid-cols-2 lg:gap-20">
        {featureGroups.map(({ title, features }) => (
          <section key={title}>
            <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
            <ul className="mt-7 grid gap-x-10 gap-y-8 sm:max-lg:grid-cols-2">
              {features.map(({ Icon, title: name, description }) => (
                <li key={name} className="flex gap-4">
                  <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
                  <div>
                    <h3 className="font-bold">{name}</h3>
                    <p className="mt-1 text-muted">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
};

export default HomePage;
