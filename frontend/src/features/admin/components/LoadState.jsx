import Message from '../../../components/Message.jsx';

// What to show while there is nothing to show yet, or when loading failed.
const LoadState = ({ error, onRetry }) =>
  error ? (
    <div className="mt-8 grid justify-items-start gap-4">
      <Message tone="error">This could not be loaded. {error}</Message>
      <button type="button" onClick={onRetry} className="button-secondary">
        Try again
      </button>
    </div>
  ) : (
    <div role="status" className="mt-8">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true" className="h-64 rounded-2xl bg-line/50 motion-safe:animate-pulse" />
    </div>
  );

export default LoadState;
