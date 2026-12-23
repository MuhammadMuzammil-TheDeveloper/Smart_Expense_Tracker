import { CircleCheck } from 'lucide-react';
import { useEffect } from 'react';

const VISIBLE_MS = 4000;

// Confirms a finished action, then goes away by itself.
const Toast = ({ message, onDismiss }) => {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-5 lg:bottom-8"
    >
      {message && (
        <p className="flex items-center gap-3 rounded-lg bg-primary px-5 py-3 font-bold text-on-primary shadow-xl">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
};

export default Toast;
