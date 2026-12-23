import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react';
import { useBackendHealth } from '../hooks/useBackendHealth.js';

const statusTexts = {
  checking: 'Checking the connection',
  healthy: 'All systems connected',
  databaseDown: 'Database is not connected. Check MONGODB_URI in backend/.env.',
  unreachable: 'Server cannot be reached. Start the backend, then check the .env addresses.',
};

const statusIcons = { checking: LoaderCircle, healthy: CircleCheck };

// One line for the page footer that shows whether the API and database respond.
const BackendStatus = () => {
  const { status, message, checkHealth } = useBackendHealth();
  const Icon = statusIcons[status] ?? CircleX;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <p role="status" className="flex items-center gap-2">
        <Icon
          aria-hidden="true"
          className={`size-4 shrink-0 ${status === 'checking' ? 'motion-safe:animate-spin' : ''}`}
        />
        {statusTexts[status] ?? message}
      </p>
      {status !== 'checking' && (
        <button type="button" onClick={checkHealth} className="cursor-pointer py-1 underline underline-offset-4">
          Check again
        </button>
      )}
    </div>
  );
};

export default BackendStatus;
