import { Link, useLocation } from 'react-router';
import AuthForm from '../components/AuthForm.jsx';
import NewPasswordField from '../components/NewPasswordField.jsx';
import FormField from '../../../components/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useApiForm } from '../../../hooks/useApiForm.js';

const RegisterPage = () => {
  const { register } = useAuth();
  const location = useLocation();
  const form = useApiForm(register);

  return (
    <AuthForm
      title="Create an account"
      intro="Your records are private to your account."
      form={form}
      submitLabel="Create account"
      busyLabel="Creating account"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="text-link">
            Log in
          </Link>
        </>
      }
    >
      <FormField
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={60}
        error={form.fieldErrors.name}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        error={form.fieldErrors.email}
      />
      <NewPasswordField label="Password" error={form.fieldErrors.password} />
    </AuthForm>
  );
};

export default RegisterPage;
