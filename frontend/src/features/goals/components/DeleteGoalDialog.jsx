import Dialog from '../../../components/Dialog.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { deleteGoal } from '../services/goalService.js';

const DeleteGoalDialog = ({ goal, onClose, onDeleted }) => {
  const form = useApiForm(async () => {
    await deleteGoal(goal.id);
    onDeleted('Goal deleted');
  });

  return (
    <Dialog title={`Delete ${goal.title}?`} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-4 grid gap-6">
        <p>The goal and its progress are removed. You cannot undo this.</p>
        {form.formError && <Message tone="error">{form.formError}</Message>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            Delete goal
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default DeleteGoalDialog;
