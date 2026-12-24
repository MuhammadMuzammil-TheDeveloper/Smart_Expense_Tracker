import Dialog from '../../../components/Dialog.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { updateUser } from '../services/adminService.js';

const actions = {
  promote: {
    changes: { role: 'ADMIN' },
    title: (name) => `Make ${name} an admin?`,
    text: 'Admins can block users, change roles and edit the default categories.',
    button: 'Make admin',
    done: (name) => `${name} is now an admin`,
  },
  demote: {
    changes: { role: 'USER' },
    title: (name) => `Remove the admin role from ${name}?`,
    text: 'The account and its records stay. Only the admin area is closed to this user.',
    button: 'Remove admin',
    done: (name) => `${name} is no longer an admin`,
  },
  block: {
    changes: { isBlocked: true },
    title: (name) => `Block ${name}?`,
    text: 'This user is logged out at once and cannot log in. All records are kept, and you can unblock the account later.',
    button: 'Block user',
    done: (name) => `${name} blocked`,
  },
  unblock: {
    changes: { isBlocked: false },
    title: (name) => `Unblock ${name}?`,
    text: 'This user can log in again and finds all records as they were.',
    button: 'Unblock user',
    done: (name) => `${name} unblocked`,
  },
};

const UserActionDialog = ({ action, user, onClose, onDone }) => {
  const { changes, title, text, button, done } = actions[action];
  const form = useApiForm(async () => {
    await updateUser(user.id, changes);
    onDone(done(user.name));
  });

  return (
    <Dialog title={title(user.name)} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-4 grid gap-6">
        <p>{text}</p>
        {form.formError && <Message tone="error">{form.formError}</Message>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            {button}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default UserActionDialog;
