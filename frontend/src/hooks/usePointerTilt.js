import { useEffect } from 'react';

const MAX_DEGREES = 7;

// Cards (.card and .tilt) lean towards the pointer. One listener serves the whole application.
// Not on touch screens, not for people who prefer less movement, and not while a form is filled in.
export const usePointerTilt = () => {
  useEffect(() => {
    const canTilt = window.matchMedia?.(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    );
    if (!canTilt) return undefined;
    let tilted = null;

    const release = () => {
      if (!tilted) return;
      tilted.style.transform = '';
      delete tilted.dataset.tilted;
      tilted = null;
    };

    const handleMove = (event) => {
      const card = canTilt.matches ? event.target.closest?.('.card, .tilt') : null;
      if (card !== tilted) release();
      if (!card || card.classList.contains('card-flat') || card.matches(':has(input:focus)')) return;

      tilted = card;
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = (event.clientX - left) / width - 0.5;
      const y = (event.clientY - top) / height - 0.5;
      // A wide card moves far at its ends, so it leans less.
      const degrees = MAX_DEGREES * Math.min(1, 420 / Math.max(width, height));
      card.dataset.tilted = '';
      card.style.setProperty('--light-x', `${(x + 0.5) * 100}%`);
      card.style.setProperty('--light-y', `${(y + 0.5) * 100}%`);
      card.style.transform = `perspective(1000px) rotateX(${(-y * 2 * degrees).toFixed(2)}deg) rotateY(${(x * 2 * degrees).toFixed(2)}deg)`;
    };

    document.addEventListener('pointermove', handleMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    return () => {
      release();
      document.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('pointerleave', release);
    };
  }, []);
};
