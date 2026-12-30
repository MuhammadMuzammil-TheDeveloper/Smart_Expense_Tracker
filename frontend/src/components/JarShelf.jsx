import { useMemo } from 'react';
import Scene3D from './Scene3D.jsx';

const MAX_JARS = 6;

// A row of 3D jars. Each is filled up to its percentage, and its name is below it.
// jars: [{ id, name, percent, status }], status as in three/jars.js
const JarShelf = ({ jars }) => {
  // The picture gets new data only when a number has changed.
  const key = JSON.stringify(
    jars.slice(0, MAX_JARS).map(({ percent, status }) => ({ percent, status }))
  );
  const data = useMemo(() => JSON.parse(key), [key]);

  return (
    <div className="mt-4">
      <Scene3D name="jars" data={data} className={jars.length > 3 ? 'h-48 sm:h-80' : 'h-72 sm:h-88'}>
        {jars.slice(0, MAX_JARS).map(({ id, name, percent }) => (
          <li
            key={id}
            // On a phone every name gets an equal part of the width.
            style={{ maxWidth: `min(9rem, ${Math.floor(68 / Math.min(jars.length, MAX_JARS))}vw)` }}
            className="text-center text-sm leading-tight sm:text-base"
          >
            <span className="block truncate">{name}</span>
            <strong className="font-display sm:text-xl">{percent}%</strong>
          </li>
        ))}
      </Scene3D>
      {jars.length > MAX_JARS && (
        <p className="mt-2 text-sm text-white/90">The first {MAX_JARS} are shown as jars.</p>
      )}
    </div>
  );
};

export default JarShelf;
