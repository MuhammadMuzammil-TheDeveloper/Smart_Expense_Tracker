import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';
import { formatMoney } from '../utils/formatMoney.js';

const DURATION_MS = 700;

const easeOut = (progress) => 1 - (1 - progress) ** 4;

// Counts from the previous value to the new one, at first from 0.
// Screen readers and tests always get the final value.
const AnimatedNumber = ({ value, format = formatMoney }) => {
  const visibleRef = useRef(null);
  const shownRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = visibleRef.current;
    const from = shownRef.current;
    const show = (number) => {
      shownRef.current = number;
      element.textContent = format(number);
    };

    if (reducedMotion || from === value) {
      show(value);
      return undefined;
    }

    let frame;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, Math.max(0, now - start) / DURATION_MS);
      // Whole numbers on the way, so the decimals do not flicker.
      show(progress === 1 ? value : Math.round(from + (value - from) * easeOut(progress)));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    step(start);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, format, reducedMotion]);

  return (
    <>
      <span className="sr-only">{format(value)}</span>
      <span ref={visibleRef} aria-hidden="true" />
    </>
  );
};

export default AnimatedNumber;
