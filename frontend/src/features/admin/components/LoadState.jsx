import Message from '../../../components/Message.jsx';
import Skeleton from '../../../components/Skeleton.jsx';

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
    <div className="mt-8">
      <Skeleton label="Loading" className="h-64" />
    </div>
  );

export default LoadState;
