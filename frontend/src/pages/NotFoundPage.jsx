import { Link } from 'react-router';
import Scene3D from '../components/Scene3D.jsx';

const EMPTY_JAR = [{ percent: 0, status: 'goal' }];

const NotFoundPage = () => (
  <section className="grid items-center gap-8 py-14 sm:grid-cols-2">
    <div>
    <h1 className="page-title">Page not found</h1>
    <p className="mt-4 text-lg text-muted">There is nothing at this address.</p>
    <Link to="/" className="button-primary mt-8">
      Go to the home page
    </Link>
    </div>
    <Scene3D name="jars" data={EMPTY_JAR} className="h-96" />
  </section>
);

export default NotFoundPage;
