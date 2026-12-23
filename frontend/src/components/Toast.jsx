import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';

const tones = {
  success: { Icon: CircleCheck, accent: 'border-safe', visibleMs: 4000 },
  // Budget alerts stay longer, because they are worth reading.
  warning: { Icon: TriangleAlert, accent: 'border-warn', visibleMs: 9000 },
  exceeded: { Icon: CircleAlert, accent: 'border-over', visibleMs: 9000 },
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
          className={`flex max-w-md items-center gap-3 rounded-lg border-l-8 bg-ink px-5 py-3.5 font-bold text-page shadow-xl ${accent}`}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          {text}
        </p>
      )}
    </div>
  );
};

export default Toast;
