import { Link } from 'react-router';

// The mark is a small budget meter: within budget, near the limit, over it.
const Logo = ({ to = '/' }) => (
  <Link to={to} className="group inline-flex items-center gap-3 leading-tight font-extrabold">
    <span aria-hidden="true" className="flex h-7 w-9 shrink-0 overflow-hidden rounded-md *:transition-[width] *:duration-500 *:ease-settle">
      <span className="w-[60%] bg-[#4fb286] motion-safe:group-hover:w-[34%]" />
      <span className="w-[22%] bg-warn motion-safe:group-hover:w-[33%]" />
      <span className="w-[18%] bg-[#d9503f] motion-safe:group-hover:w-[33%]" />
    </span>
    Smart Expense Tracker
  </Link>
);

export default Logo;
