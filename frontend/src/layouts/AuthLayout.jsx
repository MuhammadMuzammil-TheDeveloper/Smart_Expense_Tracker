import { Outlet } from 'react-router';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

// The tall bar is a month's budget: most of it is safe, then the alert, then the limit.
// It fills up in that order when the page opens.
const BudgetColumn = () => (
  <div aria-hidden="true" className="flex h-full gap-5">
    <div className="flex w-24 flex-col gap-0.5 overflow-hidden rounded-2xl xl:w-32">
      {[
        { className: 'h-[20%] bg-[#d9503f]', delay: 1150, duration: 450 },
        { className: 'h-[16%] bg-warn', delay: 800, duration: 350 },
        { className: 'flex-1 bg-[#4fb286]', delay: 0, duration: 800 },
      ].map(({ className, delay, duration }) => (
        <div
          key={className}
          className={`grow-y ${className}`}
          style={{ '--i': 1, '--step': `${delay}ms`, animationDuration: `${duration}ms` }}
        />
      ))}
    </div>
    <div className="relative flex-1 text-white/85">
      <p className="fade absolute top-[20%] -translate-y-1/2" style={{ '--delay': '1300ms' }}>
        <strong className="block text-2xl text-white">100%</strong>
        Your limit
      </p>
      <p className="fade absolute top-[36%] -translate-y-1/2" style={{ '--delay': '900ms' }}>
        <strong className="block text-2xl text-white">80%</strong>
        First alert
      </p>
    </div>
  </div>
);

// Login, registration and password reset.
const AuthLayout = () => (
  <div className="grid min-h-dvh lg:grid-cols-[2fr_3fr]">
    <aside className="brand-panel hidden flex-col gap-10 p-10 lg:flex xl:p-14">
      <Logo />
      <p className="max-w-sm text-3xl leading-tight font-extrabold tracking-tight text-balance xl:text-4xl">
        Spend with the whole month in view
      </p>
      <div className="min-h-64 flex-1">
        <BudgetColumn />
      </div>
    </aside>

    <div className="flex flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between py-5 lg:justify-end">
        <div className="lg:hidden">
          <Logo />
        </div>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 lg:pb-24">
        <Outlet />
      </main>
    </div>
  </div>
);

export default AuthLayout;
