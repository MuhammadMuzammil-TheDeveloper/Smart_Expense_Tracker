import { Link, useLocation, useNavigate } from 'react-router';
import AuthForm from '../components/AuthForm.jsx';
import NewPasswordField from '../components/NewPasswordField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { resetPassword } from '../services/authService.js';

const ResetPasswordPage = () => {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { endSession } = useAuth();
  const token = new URLSearchParams(hash.slice(1)).get('token');

  const form = useApiForm(async ({ password }) => {
    const notice = await resetPassword({ token, password });
    // The API has ended every login of this account, so forget the one stored here too.
    endSession();
    navigate('/login', { replace: true, state: { notice } });
  });

  if (!token) {
    return (
      <section>
        <h1 className="text-4xl font-extrabold tracking-tight">This reset link is incomplete</h1>
        <p className="mt-4 text-muted">Open the full link you received, or request a new one.</p>
        <Link to="/forgot-password" className="button-primary mt-8">
          Request a new link
        </Link>
      </section>
    );
  }

  return (
    <AuthForm
      title="Choose a new password"
      intro="Saving it logs you out on every device."
      form={{ ...form, formError: form.fieldErrors.token ?? form.formError }}
      submitLabel="Save new password"
      busyLabel="Saving new password"
      footer={
        <Link to="/forgot-password" className="text-link">
          Request a new link
        </Link>
      }
    >
      <NewPasswordField label="New password" error={form.fieldErrors.password} />
    </AuthForm>
  );
};

export default ResetPasswordPage;
