import { useState } from 'react';

// Shared form state: sends the fields to "submit" and collects the errors the API reports.
export const useApiForm = (submit) => {
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setFieldErrors({});
    setFormError('');
    setIsSubmitting(true);

    try {
      await submit(values);
    } catch (error) {
      const errors = {};
      // Show only the first problem of each field.
      error.errors?.forEach(({ field, message }) => {
        errors[field] ??= message;
      });
      setFieldErrors(errors);
      setFormError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return { fieldErrors, formError, isSubmitting, handleSubmit };
};
