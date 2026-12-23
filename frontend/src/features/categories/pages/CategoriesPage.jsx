import { Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import Message from '../../../components/Message.jsx';
import SegmentedControl from '../../../components/SegmentedControl.jsx';
import Toast from '../../../components/Toast.jsx';
import CategoryFormDialog from '../components/CategoryFormDialog.jsx';
import CategoryGrid, { CategoryGridSkeleton } from '../components/CategoryGrid.jsx';
import DeleteCategoryDialog from '../components/DeleteCategoryDialog.jsx';
import { useCategories } from '../hooks/useCategories.js';

const typeOptions = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
];

const CategoriesPage = () => {
  const { categories, error, reload } = useCategories();
  // The type is part of the address, so it survives a refresh and can be linked to.
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get('type') === 'income' ? 'income' : 'expense';
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  // null, { action: 'add' }, or { action: 'edit' | 'delete', category }
  const { state } = useLocation();
  const [dialog, setDialog] = useState(state?.openAddForm ? { action: 'add' } : null);

  useEffect(() => {
    // The overview page asked for the form once. Forget that, so a refresh does not reopen it.
    if (state?.openAddForm) {
      setSearchParams((current) => current, { replace: true, state: null });
    }
  }, [state, setSearchParams]);

  const dismissToast = useCallback(() => setToast(''), []);
  const closeDialog = () => setDialog(null);
  const finishDialog = (message) => {
    closeDialog();
    // Show the changed list in full, even if a search was active.
    setSearch('');
    setToast(message);
    reload();
  };

  const term = search.trim().toLowerCase();
  const ofType = categories?.filter((category) => category.type === type) ?? [];
  const shown = ofType.filter((category) => category.name.toLowerCase().includes(term));
  const own = shown.filter((category) => !category.isDefault);
  const defaults = shown.filter((category) => category.isDefault);
  const hasOwn = ofType.some((category) => !category.isDefault);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl font-extrabold tracking-tight">Categories</h1>
        <button type="button" onClick={() => setDialog({ action: 'add' })} className="button-primary">
          <Plus aria-hidden="true" className="size-5" />
          Add category
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <SegmentedControl
          label="Category type"
          options={typeOptions.map((option) => ({
            ...option,
            count: categories?.filter((category) => category.type === option.value).length,
          }))}
          value={type}
          onChange={(value) => setSearchParams({ type: value }, { replace: true })}
        />

        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories"
            aria-label="Search categories"
            className="h-12 w-full rounded-lg bg-surface pr-3 pl-11 placeholder:text-muted"
          />
        </div>
      </div>

      {error && (
        <div className="mt-8 grid justify-items-start gap-4">
          <Message tone="error">Categories could not be loaded. {error}</Message>
          <button type="button" onClick={reload} className="button-secondary">
            Try again
          </button>
        </div>
      )}
      {!categories && !error && <CategoryGridSkeleton />}

      {categories && term && shown.length === 0 && (
        <div className="mt-10">
          <p className="text-lg">
            No {type} category matches “{search.trim()}”.
          </p>
          <button type="button" onClick={() => setSearch('')} className="button-secondary mt-4">
            Clear search
          </button>
        </div>
      )}

      {categories && (own.length > 0 || (!hasOwn && !term)) && (
        <section aria-labelledby="own-heading" className="mt-10">
          <h2 id="own-heading" className="text-xl font-bold">
            Your categories
          </h2>
          {own.length > 0 ? (
            <CategoryGrid
              categories={own}
              onEdit={(category) => setDialog({ action: 'edit', category })}
              onDelete={(category) => setDialog({ action: 'delete', category })}
            />
          ) : (
            <p className="mt-4 rounded-xl border-2 border-dashed border-line px-5 py-6 text-muted">
              None yet. Add an {type} category when the default ones do not fit.
            </p>
          )}
        </section>
      )}

      {defaults.length > 0 && (
        <section aria-labelledby="default-heading" className="mt-10">
          <h2 id="default-heading" className="text-xl font-bold">
            Default categories
          </h2>
          <CategoryGrid categories={defaults} />
        </section>
      )}

      <Toast message={toast} onDismiss={dismissToast} />

      {(dialog?.action === 'add' || dialog?.action === 'edit') && (
        <CategoryFormDialog
          type={type}
          category={dialog.category}
          onClose={closeDialog}
          onSaved={finishDialog}
        />
      )}
      {dialog?.action === 'delete' && (
        <DeleteCategoryDialog
          category={dialog.category}
          onClose={closeDialog}
          onDeleted={finishDialog}
        />
      )}
    </>
  );
};

export default CategoriesPage;
