import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import type { User } from '../../comments/discussion';
import { splitMention } from '../../comments/mention';
import { Avatar } from '../Avatar/Avatar';
import './CommentForm.css';

interface CommentFormProps {
  /** For the button that opens the form */
  id?: string;
  /** Shows the avatar. Left out inside a card, which already has one */
  author?: User;
  label: string;
  submitLabel: string;
  initialText?: string;
  /** A reply needs more than the mention of this username */
  replyingTo?: string;
  /** For forms that open on request: puts the cursor after the text */
  autoFocus?: boolean;
  onSubmit: (content: string) => void;
}

export function CommentForm({
  id,
  author,
  label,
  submitLabel,
  initialText = '',
  replyingTo = '',
  autoFocus = false,
  onSubmit,
}: CommentFormProps) {
  const fieldId = useId();
  const [text, setText] = useState(initialText);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!autoFocus || !field.current) return;
    const end = field.current.value.length;
    field.current.focus();
    field.current.setSelectionRange(end, end);
  }, [autoFocus]);

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!field.current) return;
    const isBlank = splitMention(text, replyingTo).rest.trim() === '';

    // The browser's own message, because the design has no error state
    field.current.setCustomValidity(isBlank ? 'Write something first.' : '');
    if (!field.current.reportValidity()) {
      field.current.focus();
      return;
    }
    onSubmit(text.trim());
    setText('');
  }

  return (
    <form
      id={id}
      className={author ? 'comment-form' : 'comment-form comment-form--in-card'}
      noValidate
      onSubmit={handleSubmit}
    >
      <label className="visually-hidden" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        className="comment-form__field"
        id={fieldId}
        ref={field}
        placeholder={`${label}…`}
        value={text}
        onChange={(event) => {
          event.target.setCustomValidity('');
          setText(event.target.value);
        }}
      />
      {author && (
        <div className="comment-form__avatar">
          <Avatar user={author} />
        </div>
      )}
      <button className="comment-form__submit button" type="submit">
        {submitLabel}
      </button>
    </form>
  );
}
