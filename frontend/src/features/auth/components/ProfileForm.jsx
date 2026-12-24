import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { useAuth } from '../hooks/useAuth.js';

const ProfileForm = ({ onSaved }) => {
  const { user, updateProfile } = useAuth();
  const form = useApiForm(async (values) => {
    await updateProfile(values);
    onSaved('Name saved');
  });

  return (
    <form onSubmit={form.handleSubmit} aria-labelledby="name-heading" className="card">
      <h2 id="name-heading" className="text-xl font-bold">
        Your name
      </h2>
      <div className="mt-5 grid justify-items-start gap-5 *:w-full">
        {form.formError && !form.fieldErrors.name && (
          <Message tone="error">{form.formError}</Message>
        )}
        <FormField
          label="Name"
          name="name"
          autoComplete="name"
          minLength={2}
          maxLength={60}
          defaultValue={user.name}
          error={form.fieldErrors.name}
        />
        <button type="submit" disabled={form.isSubmitting} className="button-primary sm:w-auto">
          Save name
        </button>
      </div>
    </form>
  );
};

export default ProfileForm;
