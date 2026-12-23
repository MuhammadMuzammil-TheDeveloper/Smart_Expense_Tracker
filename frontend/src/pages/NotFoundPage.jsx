import { Link } from 'react-router';

const NotFoundPage = () => (
  <section className="py-20">
    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Page not found</h1>
    <p className="mt-4 text-lg text-muted">There is nothing at this address.</p>
    <Link to="/" className="mt-8 inline-block font-bold underline underline-offset-4">
      Go to the home page
    </Link>
  </section>
);

export default NotFoundPage;
