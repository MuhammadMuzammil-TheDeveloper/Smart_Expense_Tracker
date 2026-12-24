import { formatFullDate, toDayString } from '../../../utils/dates.js';

const Tag = ({ className, children }) => (
  <span className={`rounded-md px-2 py-0.5 text-sm font-bold ${className}`}>{children}</span>
);

// onChange receives the action to confirm: "promote", "demote", "block" or "unblock".
const UserRow = ({ user, isSelf, onChange }) => {
  const { name, email, role, isBlocked, createdAt, transactionCount } = user;
  const isAdmin = role === 'ADMIN';

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-64">
        <p className="flex flex-wrap items-center gap-2">
          <strong className="wrap-anywhere">{name}</strong>
          {isAdmin && <Tag className="bg-tint">Admin</Tag>}
          {isBlocked && <Tag className="border border-ink">Blocked</Tag>}
          {isSelf && <span className="text-sm text-muted">This is you</span>}
        </p>
        <p className="wrap-anywhere">{email}</p>
        <p className="mt-1 text-sm text-muted">
          Joined {formatFullDate(toDayString(new Date(createdAt)))},{' '}
          {transactionCount === 1 ? '1 transaction' : `${transactionCount} transactions`}
        </p>
      </div>
      {!isSelf && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange(isAdmin ? 'demote' : 'promote')}
            aria-label={`${isAdmin ? 'Remove admin role from' : 'Make admin:'} ${name}`}
            className="button-secondary h-11 px-4"
          >
            {isAdmin ? 'Remove admin' : 'Make admin'}
          </button>
          <button
            type="button"
            onClick={() => onChange(isBlocked ? 'unblock' : 'block')}
            aria-label={`${isBlocked ? 'Unblock' : 'Block'} ${name}`}
            className="button-secondary h-11 px-4"
          >
            {isBlocked ? 'Unblock' : 'Block'}
          </button>
        </div>
      )}
    </li>
  );
};

export default UserRow;
