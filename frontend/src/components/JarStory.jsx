import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';
import Scene3D from './Scene3D.jsx';

const STEP_MS = 2600;
// An example month in four steps
const steps = [
  { text: 'Rs 9,000 of Rs 20,000 spent', jars: [{ percent: 45, status: 'ok' }] },
  { text: 'Rs 13,400 of Rs 20,000 spent', jars: [{ percent: 67, status: 'ok' }] },
  { text: '84% used. Time to slow down.', jars: [{ percent: 84, status: 'warning' }] },
  { text: 'The month ends at 95%, below the limit.', jars: [{ percent: 95, status: 'warning' }] },
];
const ALERT_STEP = 2;

// The picture next to the login form: a jar fills up, and the alert comes in time.
const JarStory = () => {
  const isStill = usePrefersReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isStill) return undefined;
    const timer = setInterval(() => setStep((current) => (current + 1) % steps.length), STEP_MS);
    return () => clearInterval(timer);
  }, [isStill]);

  const { text, jars } = steps[isStill ? ALERT_STEP : step];
  return (
    <div aria-hidden="true">
      <Scene3D name="jars" data={jars} className="h-[52vh] min-h-80" />
      <p key={text} className="pop mt-2 text-center font-display text-xl font-bold">
        {text}
      </p>
    </div>
  );
};

export default JarStory;
