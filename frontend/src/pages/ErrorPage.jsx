// Shown when a page crashes or its code cannot be loaded, for example without internet
// or when a new version was released while the page was open. Reloading solves both.
const ErrorPage = () => (
  <main className="mx-auto max-w-xl px-5 py-24">
    <h1 className="text-4xl font-extrabold tracking-tight">This page could not be shown</h1>
    <p className="mt-4 text-lg text-muted">
      Your records are safe. Check your internet connection, then load the page again.
    </p>
    <div className="mt-8 flex flex-wrap gap-3">
      <button type="button" onClick={() => window.location.reload()} className="button-primary">
        Load again
      </button>
      <a href="/" className="button-secondary">
        Go to the home page
      </a>
    </div>
  </main>
);

export default ErrorPage;
