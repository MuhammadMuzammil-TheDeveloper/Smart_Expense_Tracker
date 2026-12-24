// A short message above a form or list. Errors are announced immediately by screen readers.
const Message = ({ tone = 'info', children }) => (
  <p
    role={tone === 'error' ? 'alert' : 'status'}
    className={`rounded-lg border-l-6 bg-surface px-4 py-3 shadow-card ${
      tone === 'error' ? 'shake border-over' : 'enter border-safe'
    }`}
  >
    {children}
  </p>
);

export default Message;
