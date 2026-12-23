import Message from '../../../components/Message.jsx';

// The frame shared by all authentication pages: heading, message, fields, button and links.
const AuthForm = ({ title, intro, notice, form, submitLabel, busyLabel, footer, children }) => (
  <section className="w-full">
    <h1 className="text-4xl font-extrabold tracking-tight">{title}</h1>
    {intro && <p className="mt-3 text-muted">{intro}</p>}

    {notice && (
      <div className="mt-6">
        <Message>{notice}</Message>
      </div>
    )}
    {form.formError && (
      <div className="mt-6">
        <Message tone="error">{form.formError}</Message>
      </div>
    )}

    <form onSubmit={form.handleSubmit} className="mt-8 grid gap-5">
      {children}
      <button type="submit" disabled={form.isSubmitting} className="button-primary mt-2 w-full">
        {form.isSubmitting ? busyLabel : submitLabel}
      </button>
    </form>

    {footer && <div className="mt-6 text-muted">{footer}</div>}
  </section>
);

export default AuthForm;
