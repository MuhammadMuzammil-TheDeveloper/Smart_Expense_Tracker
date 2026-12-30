// A turning coin with a line of text, while a page is loading.
const CoinLoader = ({ children }) => (
  <div role="status" className="grid justify-items-center gap-6 py-24 font-bold">
    <span aria-hidden="true" className="coin">
      Rs
    </span>
    {children}
  </div>
);

export default CoinLoader;
