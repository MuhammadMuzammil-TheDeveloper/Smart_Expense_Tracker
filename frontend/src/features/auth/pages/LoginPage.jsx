import { Link, useLocation } from 'react-router';
import AuthForm from '../components/AuthForm.jsx';
import FormField from '../../../components/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useApiForm } from '../../../hooks/useApiForm.js';

const LoginPage = () => {
  const { login } = useAuth();
  const location = useLocation();
  // After a successful login, RequireGuest moves the user on.
  const form = useApiForm(login);

  return (
    <AuthForm
      title="Log in"
      notice={form.formError ? null : location.state?.notice}
      form={form}
      submitLabel="Log in"
      busyLabel="Logging in"
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={location.state} className="text-link">
            Create an account
          </Link>
        </>
      }
    >
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        error={form.fieldErrors.email}
      />
      <div>
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          error={form.fieldErrors.password}
        />
        <Link to="/forgot-password" className="text-link mt-3 inline-block">
          Forgot your password?
        </Link>
      </div>
    </AuthForm>
  );
};

export default LoginPage;
