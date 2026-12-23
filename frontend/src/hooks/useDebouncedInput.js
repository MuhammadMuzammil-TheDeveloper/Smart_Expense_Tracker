import { useEffect, useRef, useState } from 'react';

const DELAY_MS = 350;

// For inputs that start a search: typing shows at once, but "onCommit" waits for a short pause.
// Returns the props for the <input>.
export const useDebouncedInput = (value, onCommit) => {
  const [text, setText] = useState(value);
  const timerRef = useRef(null);
  const lastCommittedRef = useRef(value);

  // Follow changes made elsewhere, such as "Clear filters" or the back button.
  useEffect(() => {
    if (value !== lastCommittedRef.current) {
      lastCommittedRef.current = value;
      clearTimeout(timerRef.current);
      setText(value);
    }
  }, [value]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const onChange = (event) => {
    const next = event.target.value;
    setText(next);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      lastCommittedRef.current = next;
      onCommit(next);
    }, DELAY_MS);
  };

  return { value: text, onChange };
};
