import { useEffect, useState } from 'react';

// True from the moment the element is scrolled into view, and then for good.
// const [ref, isInView] = useInView(); "threshold" is the part of it that must be visible.
export const useInView = (threshold = 0.35) => {
  const [element, setElement] = useState(null);
  // Without the browser feature (in tests) everything counts as visible.
  const [isInView, setIsInView] = useState(() => !('IntersectionObserver' in window));

  useEffect(() => {
    if (!element || isInView) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsInView(true),
      { threshold }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, isInView, threshold]);

  return [setElement, isInView];
};
