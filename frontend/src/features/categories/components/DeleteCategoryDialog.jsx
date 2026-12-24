import Dialog from '../../../components/Dialog.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { deleteCategory } from '../services/categoryService.js';

const DeleteCategoryDialog = ({
  category,
  text = 'Its budgets are deleted too. You cannot undo this.',
  onDelete = deleteCategory,
  onClose,
  onDeleted,
}) => {
  const form = useApiForm(async () => {
    await onDelete(category.id);
    onDeleted(`${category.name} deleted`);
  });

  return (
    <Dialog title={`Delete ${category.name}?`} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-4 grid gap-6">
        <p>{text}</p>
        {form.formError && <Message tone="error">{form.formError}</Message>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            Delete category
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default DeleteCategoryDialog;
