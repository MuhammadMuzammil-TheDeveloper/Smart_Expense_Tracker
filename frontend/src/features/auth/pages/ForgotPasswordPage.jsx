import { useState } from 'react';
import { Link } from 'react-router';
import AuthForm from '../components/AuthForm.jsx';
import FormField from '../../../components/FormField.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { forgotPassword } from '../services/authService.js';

const ForgotPasswordPage = () => {
  const [notice, setNotice] = useState('');
  const form = useApiForm(async (values) => {
    setNotice('');
    setNotice(await forgotPassword(values));
  });

  return (
    <AuthForm
      title="Reset your password"
      intro="Enter your account email to get a link. It works for 15 minutes."
      notice={notice}
      form={form}
      submitLabel="Send reset link"
      busyLabel="Sending reset link"
      footer={
        <Link to="/login" className="text-link">
          Back to log in
        </Link>
      }
    >
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        error={form.fieldErrors.email}
      />
    </AuthForm>
  );
};

export default ForgotPasswordPage;
