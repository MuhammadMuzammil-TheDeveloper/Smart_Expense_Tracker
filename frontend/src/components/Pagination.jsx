import { ChevronLeft, ChevronRight } from 'lucide-react';

// Shows nothing while there is only one page.
const Pagination = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
        className="button-secondary px-3"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </button>
      <p>
        Page {page} of {totalPages}
      </p>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
        className="button-secondary px-3"
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </button>
    </nav>
  );
};

export default Pagination;
