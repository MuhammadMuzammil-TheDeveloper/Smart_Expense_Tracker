import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoryFormDialog from '../src/features/categories/components/CategoryFormDialog.jsx';

const open = (props) => {
  const onSaved = vi.fn();
  render(<CategoryFormDialog type="expense" onClose={vi.fn()} onSaved={onSaved} {...props} />);
  return onSaved;
};

test('adds a category with its name, type and icon', async () => {
  const onCreate = vi.fn().mockResolvedValue();
  const onSaved = open({ onCreate });
  await userEvent.type(screen.getByLabelText('Name'), 'Pets');
  await userEvent.click(screen.getByRole('button', { name: 'Add category' }));
  expect(onCreate).toHaveBeenCalledWith({ name: 'Pets', icon: 'tag', type: 'expense' });
  expect(onSaved).toHaveBeenCalledWith('Pets added');
});

test('shows a problem next to the field and keeps what was typed', async () => {
  const message = 'You already have an expense category with this name';
  const onCreate = vi.fn().mockRejectedValue({ message, errors: [{ field: 'name', message }] });
  const onSaved = open({ onCreate });
  const field = screen.getByLabelText('Name');
  await userEvent.type(field, 'Food');
  await userEvent.click(screen.getByRole('button', { name: 'Add category' }));
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(field).toHaveValue('Food');
  expect(field).toBeInvalid();
  expect(onSaved).not.toHaveBeenCalled();
});
