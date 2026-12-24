import Dialog from '../../../components/Dialog.jsx';
import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { createCategory, updateCategory } from '../services/categoryService.js';
import IconPicker from './IconPicker.jsx';

// Adds a category of the given type or, when "category" is passed, edits that one.
// The admin area passes its own onCreate and onUpdate, for the default categories.
const CategoryFormDialog = ({
  type,
  category,
  onCreate = createCategory,
  onUpdate = updateCategory,
  onClose,
  onSaved,
}) => {
  const form = useApiForm(async (values) => {
    if (category) {
      await onUpdate(category.id, values);
    } else {
      await onCreate({ ...values, type });
    }
    onSaved(category ? `${values.name} saved` : `${values.name} added`);
  });

  return (
    <Dialog title={category ? 'Edit category' : `Add an ${type} category`} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-6 grid gap-5">
        {form.formError && !form.fieldErrors.name && (
          <Message tone="error">{form.formError}</Message>
        )}
        <FormField
          label="Name"
          name="name"
          maxLength={30}
          autoComplete="off"
          defaultValue={category?.name}
          error={form.fieldErrors.name}
        />
        <IconPicker defaultValue={category?.icon ?? 'tag'} />
        <div className="mt-2 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            {category ? 'Save category' : 'Add category'}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default CategoryFormDialog;
