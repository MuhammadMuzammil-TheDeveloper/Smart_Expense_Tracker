import { useMemo } from 'react';
import Scene3D from '../../../components/Scene3D.jsx';

const getStatus = (percent) => {
  if (percent >= 100) return 'exceeded';
  return percent >= 80 ? 'warning' : 'ok';
};

// The jar is the income, and the coins in it are what was spent of it. The sentence below the
// totals says the same in words.
const IncomeJar = ({ income, expense }) => {
  const percent = income > 0 ? Math.floor((expense / income) * 100) : 100;
  const data = useMemo(() => [{ percent, status: getStatus(percent) }], [percent]);

  return <Scene3D name="jars" data={data} className="h-60" />;
};

export default IncomeJar;
