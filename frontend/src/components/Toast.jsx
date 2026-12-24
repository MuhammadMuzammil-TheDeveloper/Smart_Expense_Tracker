import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';

const tones = {
  success: { Icon: CircleCheck, accent: 'bg-safe', visibleMs: 4000 },
  // Budget alerts stay longer, because they are worth reading.
  warning: { Icon: TriangleAlert, accent: 'bg-warn', visibleMs: 9000 },
  exceeded: { Icon: CircleAlert, accent: 'bg-over', visibleMs: 9000 },
};

// Confirms a finished action, then goes away by itself.
// message: a text, or { text, tone } where tone is 'success', 'warning' or 'exceeded'
const Toast = ({ message, onDismiss }) => {
  const { text, tone = 'success' } = typeof message === 'string' ? { text: message } : message;
  const { Icon, accent, visibleMs } = tones[tone];

  useEffect(() => {
    if (!text) return undefined;
    const timer = setTimeout(onDismiss, visibleMs);
    return () => clearTimeout(timer);
  }, [message, text, visibleMs, onDismiss]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-5 lg:bottom-8"
    >
      {text && (
        <p
          key={text}
          className="toast relative flex max-w-md items-center gap-3 overflow-hidden rounded-xl bg-ink px-5 pt-3.5 pb-4.5 font-bold text-page shadow-xl"
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          {text}
          {/* Runs out when the message is about to go. */}
          <span
            aria-hidden="true"
            className={`toast-time absolute inset-x-0 bottom-0 h-1.5 ${accent}`}
            style={{ animationDuration: `${visibleMs}ms` }}
          />
        </p>
      )}
    </div>
  );
};

export default Toast;
