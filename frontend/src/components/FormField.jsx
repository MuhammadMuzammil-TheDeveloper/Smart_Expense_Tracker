import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

// A labelled input with an optional hint and error. Password fields get a show/hide button.
const FormField = ({ label, type = 'text', hint, error, ...inputProps }) => {
  const id = useId();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';
  const note = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={isPassword && isVisible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`h-12 w-full rounded-lg border-2 bg-surface transition-colors px-3 ${isPassword ? 'pr-12' : ''} ${
            error ? 'border-over' : 'border-line hover:border-muted'
          }`}
          required
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsVisible(!isVisible)}
            aria-label={isVisible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center"
          >
            {isVisible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-over' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  );
};

export default FormField;
