import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { useAuth } from '../hooks/useAuth.js';
import NewPasswordField from './NewPasswordField.jsx';

const PasswordForm = ({ onSaved }) => {
  const { user, changePassword } = useAuth();
  const form = useApiForm(async (values) => {
    await changePassword(values);
    onSaved('Password changed');
  });
  const hasFieldErrors = Object.keys(form.fieldErrors).length > 0;

  return (
    <form onSubmit={form.handleSubmit} aria-labelledby="password-heading" className="card">
      <h2 id="password-heading" className="text-xl font-bold">
        Password
      </h2>
      <p className="mt-1 text-muted">A new password logs you out on your other devices.</p>
      <div className="mt-5 grid justify-items-start gap-5 *:w-full">
        {form.formError && !hasFieldErrors && <Message tone="error">{form.formError}</Message>}
        {/* Tells password managers which account this is. */}
        <input type="email" autoComplete="username" value={user.email} readOnly hidden />
        <FormField
          label="Current password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          error={form.fieldErrors.currentPassword}
        />
        <NewPasswordField
          label="New password"
          name="newPassword"
          error={form.fieldErrors.newPassword}
        />
        <button type="submit" disabled={form.isSubmitting} className="button-primary sm:w-auto">
          Change password
        </button>
      </div>
    </form>
  );
};

export default PasswordForm;
