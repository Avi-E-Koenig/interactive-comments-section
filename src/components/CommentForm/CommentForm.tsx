import { useId, useState, type SubmitEvent } from 'react';
import type { User } from '../../comments/discussion';
import { Avatar } from '../Avatar/Avatar';
import './CommentForm.css';

interface CommentFormProps {
  author: User;
  label: string;
  submitLabel: string;
  onSubmit: (content: string) => void;
}

export function CommentForm({ author, label, submitLabel, onSubmit }: CommentFormProps) {
  const id = useId();
  const [text, setText] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem('content') as HTMLTextAreaElement;
    const content = text.trim();

    // The browser's own message, because the design has no error state
    field.setCustomValidity(content === '' ? 'Write something first.' : '');
    if (!field.reportValidity()) {
      field.focus();
      return;
    }
    onSubmit(content);
    setText('');
  }

  return (
    <form className="comment-form" noValidate onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <textarea
        className="comment-form__field"
        id={id}
        name="content"
        placeholder={`${label}…`}
        value={text}
        onChange={(event) => {
          event.target.setCustomValidity('');
          setText(event.target.value);
        }}
      />
      <div className="comment-form__avatar">
        <Avatar user={author} />
      </div>
      <button className="comment-form__submit button" type="submit">
        {submitLabel}
      </button>
    </form>
  );
}
