import { useEffect, useId, useRef } from 'react';
import './DeleteDialog.css';

interface DeleteDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
}

const CONFIRMED = 'confirmed';

/**
 * Open for as long as it is rendered. Every way out, Escape included, goes through the dialog's
 * close event, so the browser always gets to return the focus first.
 */
export function DeleteDialog({ onConfirm, onCancel }: DeleteDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      className="delete-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={(event) =>
        event.currentTarget.returnValue === CONFIRMED ? onConfirm() : onCancel()
      }
      ref={dialog}
    >
      <h2 className="delete-dialog__title" id={`${id}-title`}>
        Delete comment
      </h2>
      <p id={`${id}-text`}>
        Are you sure you want to delete this comment? This will remove the comment and can't be
        undone.
      </p>
      <div className="delete-dialog__buttons">
        <button
          className="button button--neutral"
          type="button"
          onClick={() => dialog.current?.close()}
        >
          No, cancel
        </button>
        <button
          className="button button--danger"
          type="button"
          onClick={() => dialog.current?.close(CONFIRMED)}
        >
          Yes, delete
        </button>
      </div>
    </dialog>
  );
}
