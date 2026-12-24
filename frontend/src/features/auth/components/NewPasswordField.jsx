import { Check, Circle } from 'lucide-react';
import { useState } from 'react';
import FormField from '../../../components/FormField.jsx';

// The same rules as newPassword in backend/src/validators/auth.validator.js
const rules = [
  { label: '8 characters or more', test: (password) => password.length >= 8 },
  { label: 'A letter', test: (password) => /[A-Za-z]/.test(password) },
  { label: 'A number', test: (password) => /\d/.test(password) },
];

// A password input whose rules are ticked off while typing.
const NewPasswordField = ({ label, name = 'password', error }) => {
  const [password, setPassword] = useState('');

  return (
    <div>
      <FormField
        label={label}
        name={name}
        type="password"
        autoComplete="new-password"
        error={error}
        onInput={(event) => setPassword(event.currentTarget.value)}
      />
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {rules.map(({ label: rule, test }) => {
          const isMet = test(password);
          const Icon = isMet ? Check : Circle;
          return (
            <li
              key={rule}
              className={`flex items-center gap-1.5 ${isMet ? 'font-bold' : 'text-muted'}`}
            >
              <Icon aria-hidden="true" className="size-4" />
              {rule}
              {isMet && <span className="sr-only">(done)</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default NewPasswordField;
