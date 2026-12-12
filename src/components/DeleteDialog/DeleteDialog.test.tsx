import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DeleteDialog } from './DeleteDialog';

function setup() {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(<DeleteDialog onConfirm={onConfirm} onCancel={onCancel} />);
  return { user: userEvent.setup(), onConfirm, onCancel };
}

describe('DeleteDialog', () => {
  it('opens as a modal dialog', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');

    setup();

    expect(showModal).toHaveBeenCalled();
    showModal.mockRestore();
  });

  it('confirms with "Yes, delete"', async () => {
    const { user, onConfirm, onCancel } = setup();

    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('cancels with "No, cancel"', async () => {
    const { user, onConfirm, onCancel } = setup();

    await user.click(screen.getByRole('button', { name: 'No, cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('cancels when the browser closes it, as it does for Escape', () => {
    const { onConfirm, onCancel } = setup();

    screen.getByRole<HTMLDialogElement>('dialog').close();

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
