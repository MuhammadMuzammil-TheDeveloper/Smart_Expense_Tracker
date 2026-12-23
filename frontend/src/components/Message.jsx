// A short message above a form or list. Errors are announced immediately by screen readers.
const Message = ({ tone = 'info', children }) => (
  <p
    role={tone === 'error' ? 'alert' : 'status'}
    className={`border-l-4 bg-surface px-4 py-3 ${tone === 'error' ? 'border-over' : 'border-safe'}`}
  >
    {children}
  </p>
);

export default Message;
