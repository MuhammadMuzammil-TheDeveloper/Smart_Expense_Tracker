import { Link } from 'react-router';

// The mark is a small budget meter: within budget, near the limit, over it.
const Logo = ({ to = '/' }) => (
  <Link to={to} className="inline-flex items-center gap-3 leading-tight font-extrabold">
    <span aria-hidden="true" className="flex h-7 w-9 shrink-0 overflow-hidden rounded-md">
      <span className="w-[60%] bg-[#4fb286]" />
      <span className="w-[22%] bg-warn" />
      <span className="w-[18%] bg-[#d9503f]" />
    </span>
    Smart Expense Tracker
  </Link>
);

export default Logo;
