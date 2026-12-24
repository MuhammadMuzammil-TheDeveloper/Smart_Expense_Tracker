import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import SegmentedControl from '../../../components/SegmentedControl.jsx';
import Toast from '../../../components/Toast.jsx';
import CategoryFormDialog from '../../categories/components/CategoryFormDialog.jsx';
import CategoryGrid from '../../categories/components/CategoryGrid.jsx';
import DeleteCategoryDialog from '../../categories/components/DeleteCategoryDialog.jsx';
import LoadState from '../components/LoadState.jsx';
import { useAdminData } from '../hooks/useAdminData.js';
import {
  createDefaultCategory,
  deleteDefaultCategory,
  fetchDefaultCategories,
  updateDefaultCategory,
} from '../services/adminService.js';

const types = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
];

const describeUse = ({ transactionCount }) => {
  if (transactionCount === 0) return 'Not used yet';
  return transactionCount === 1 ? '1 transaction' : `${transactionCount} transactions`;
};

const DefaultCategoriesPage = () => {
  const { data: categories, error, reload } = useAdminData(fetchDefaultCategories);
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get('type') === 'income' ? 'income' : 'expense';
  const [toast, setToast] = useState('');
  // null, { action: 'add' }, or { action: 'edit' | 'delete', category }
  const [dialog, setDialog] = useState(null);
  const dismissToast = useCallback(() => setToast(''), []);

  const closeDialog = () => setDialog(null);
  const finishDialog = (message) => {
    closeDialog();
    setToast(message);
    reload();
  };

  if (!categories || error) return <LoadState error={error} onRetry={reload} />;

  return (
    <>
      <p className="mt-8 max-w-prose text-muted">
        Every user sees these categories. A new name or icon shows at once in all accounts, also on
        older transactions.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <SegmentedControl
          label="Category type"
          options={types.map((option) => ({
            ...option,
            count: categories.filter((category) => category.type === option.value).length,
          }))}
          value={type}
          onChange={(value) => setSearchParams({ type: value }, { replace: true })}
        />
        <button type="button" onClick={() => setDialog({ action: 'add' })} className="button-primary">
          <Plus aria-hidden="true" className="size-5" />
          Add category
        </button>
      </div>

      <CategoryGrid
        categories={categories.filter((category) => category.type === type)}
        getDetail={describeUse}
        onEdit={(category) => setDialog({ action: 'edit', category })}
        onDelete={(category) => setDialog({ action: 'delete', category })}
      />

      <Toast message={toast} onDismiss={dismissToast} />
      {(dialog?.action === 'add' || dialog?.action === 'edit') && (
        <CategoryFormDialog
          type={type}
          category={dialog.category}
          onCreate={createDefaultCategory}
          onUpdate={updateDefaultCategory}
          onClose={closeDialog}
          onSaved={finishDialog}
        />
      )}
      {dialog?.action === 'delete' && (
        <DeleteCategoryDialog
          category={dialog.category}
          text="It disappears from the list of every user. You cannot undo this."
          onDelete={deleteDefaultCategory}
          onClose={closeDialog}
          onDeleted={finishDialog}
        />
      )}
    </>
  );
};

export default DefaultCategoriesPage;
