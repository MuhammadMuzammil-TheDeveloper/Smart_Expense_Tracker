import { useInView } from '../hooks/useInView.js';

// An example month for the home page: what was spent up to each day, in percent of the budget.
// After the alert on day 18 the spending slows down, and the month ends below the limit.
const DAYS = [
  3, 7, 9, 14, 21, 24, 26, 33, 38, 41, 44, 52, 57, 60, 66, 71, 76, 81, 82, 84, 84, 86, 87, 87, 89,
  91, 92, 92, 94, 95,
];
const FIRST_ALERT = 80;
const LINES = [
  { percent: 100, label: 'Your limit' },
  { percent: FIRST_ALERT, label: 'First alert' },
];
// The chart ends a little above the limit.
const SCALE_END = 112;

const toHeight = (percent) => `${(percent / SCALE_END) * 100}%`;

const steps = [
  { day: 'Day 1', text: 'You set a limit for the month and record what you spend.' },
  { day: 'Day 18', text: 'You reach 80% and hear about it at once, not at the end of the month.' },
  { day: 'Day 30', text: 'You slowed down in time. The month ends below the limit.' },
];

const MonthStory = () => {
  const [ref, isInView] = useInView();

  return (
    <section
      ref={ref}
      aria-labelledby="story-heading"
      className="brand-panel stand-up rounded-[2.5rem] px-5 py-10 sm:px-10 sm:py-14 lg:px-14"
    >
      <h2
        id="story-heading"
        className="max-w-2xl text-3xl font-display font-extrabold tracking-tight text-balance sm:text-4xl"
      >
        A month, with an alert while it still helps
      </h2>

      <div aria-hidden="true" className="relative mt-10 h-64 sm:h-80">
        {LINES.map(({ percent, label }) => (
          <div
            key={percent}
            className="absolute inset-x-0 border-t-2 border-dashed border-white/40"
            style={{ bottom: toHeight(percent) }}
          >
            <span className="absolute bottom-1 left-0 text-sm text-white/90">
              {percent}% {label}
            </span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-0.5 sm:gap-1.5">
          {DAYS.map((percent, index) => (
            <span
              key={index}
              className={`flex-1 rounded-t-sm sm:rounded-t-md ${
                isInView ? 'grow-y' : 'motion-safe:scale-y-0'
              } ${percent >= FIRST_ALERT ? 'bg-warn' : 'bg-[#58a88a]'}`}
              style={{ height: toHeight(percent), '--i': index, '--step': '45ms' }}
            />
          ))}
        </div>
      </div>

      <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
        {steps.map(({ day, text }) => (
          <li key={day}>
            <h3 className="text-xl font-bold">{day}</h3>
            <p className="mt-1 text-white/90">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-white/90">An example month, not real data.</p>
    </section>
  );
};

export default MonthStory;
