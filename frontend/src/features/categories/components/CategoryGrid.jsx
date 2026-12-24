import { Pencil, Trash2 } from 'lucide-react';
import CategoryIcon from './CategoryIcon.jsx';

const GRID = 'mt-4 grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(15rem,100%),1fr))]';

export const CategoryGridSkeleton = () => (
  <div role="status">
    <span className="sr-only">Loading categories</span>
    <div aria-hidden="true" className={GRID}>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-20 rounded-xl bg-line/50 motion-safe:animate-pulse" />
      ))}
    </div>
  </div>
);

// Edit and delete buttons appear only when both handlers are passed.
// getDetail(category) can return a line of text to show below the name.
const CategoryGrid = ({ categories, getDetail, onEdit, onDelete }) => (
  <ul className={GRID}>
    {categories.map((category) => (
      <li
        key={category.id}
        className="flex min-h-20 items-center gap-3.5 rounded-xl bg-surface py-3 pr-2 pl-4"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tint">
          <CategoryIcon name={category.icon} className="size-6" />
        </span>
        <span className="min-w-0 flex-1 wrap-anywhere">
          <strong>{category.name}</strong>
          {getDetail && <span className="block text-sm text-muted">{getDetail(category)}</span>}
        </span>
        {onEdit && onDelete && (
          <span className="flex text-muted">
            <button
              type="button"
              onClick={() => onEdit(category)}
              aria-label={`Edit ${category.name}`}
              className="icon-button hover:text-ink"
            >
              <Pencil aria-hidden="true" className="size-4.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(category)}
              aria-label={`Delete ${category.name}`}
              className="icon-button hover:text-ink"
            >
              <Trash2 aria-hidden="true" className="size-4.5" />
            </button>
          </span>
        )}
      </li>
    ))}
  </ul>
);

export default CategoryGrid;
