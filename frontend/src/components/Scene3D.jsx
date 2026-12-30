import { useEffect, useRef, useState } from 'react';
import { useInView } from '../hooks/useInView.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';

// The 3D library is large. It is loaded when the first scene comes into view.
const scenes = {
  jars: () => import('../three/jars.js'),
  stacks: () => import('../three/stacks.js'),
};

const canDraw = () => 'WebGL2RenderingContext' in window;

/*
  A 3D picture. "children" is one label per object: the picture puts them at their object, and
  without 3D they are a normal row. They hold the information, so the picture itself is hidden
  from screen readers. "data" must keep its identity while nothing changes (useMemo).
*/
const Scene3D = ({ name, data, className = 'h-72', children }) => {
  const [viewRef, isInView] = useInView(0.05);
  const containerRef = useRef(null);
  const labelsRef = useRef(null);
  const [stage, setStage] = useState(null);
  const [hasFailed, setHasFailed] = useState(() => !canDraw());
  const isStill = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || hasFailed) return undefined;
    let created;
    let isCancelled = false;

    const start = async () => {
      try {
        const [{ createStage }, { createScene }] = await Promise.all([
          import('../three/createStage.js'),
          scenes[name](),
        ]);
        if (isCancelled) return;
        created = createStage(containerRef.current, labelsRef.current, createScene, { isStill });
        setStage(created);
      } catch {
        // No graphics card, or the code could not be loaded. The labels are enough.
        if (!isCancelled) setHasFailed(true);
      }
    };
    start();

    return () => {
      isCancelled = true;
      created?.dispose();
      setStage(null);
    };
  }, [name, isInView, isStill, hasFailed]);

  useEffect(() => {
    stage?.update(data);
  }, [stage, data]);

  const state = (hasFailed && 'failed') || (stage ? 'ready' : 'loading');

  return (
    <div ref={viewRef} className="scene" data-state={state}>
      <div
        ref={containerRef}
        aria-hidden="true"
        className={hasFailed ? 'hidden' : `scene-stage ${className}`}
      />
      {children && (
        <ul ref={labelsRef} className="scene-labels">
          {children}
        </ul>
      )}
    </div>
  );
};

export default Scene3D;
