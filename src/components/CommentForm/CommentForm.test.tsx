import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CommentForm } from './CommentForm';

const author = { username: 'juliusomo', image: { png: 'julius.png', webp: 'julius.webp' } };
const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Add a comment' });
const send = () => screen.getByRole('button', { name: 'Send' });

function setup() {
  const onSubmit = vi.fn();
  render(
    <CommentForm author={author} label="Add a comment" submitLabel="Send" onSubmit={onSubmit} />,
  );
  return { user: userEvent.setup(), onSubmit };
}

describe('CommentForm', () => {
  it('submits the text without the spaces around it, then clears the field', async () => {
    const { user, onSubmit } = setup();

    await user.type(field(), '  Great work!  ');
    await user.click(send());

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('Great work!');
    expect(field()).toHaveValue('');
  });

  it('keeps line breaks', async () => {
    const { user, onSubmit } = setup();

    await user.type(field(), 'One{Enter}Two');
    await user.click(send());

    expect(onSubmit).toHaveBeenCalledWith('One\nTwo');
  });

  it.each([
    { what: 'nothing', text: '' },
    { what: 'only spaces', text: '   ' },
  ])('asks for text when there is $what', async ({ text }) => {
    const { user, onSubmit } = setup();
    if (text) await user.type(field(), text);

    await user.click(send());

    expect(onSubmit).not.toHaveBeenCalled();
    expect(field().validationMessage).toBe('Write something first.');
    expect(field()).toHaveFocus();
  });

  it('drops the message once something is typed', async () => {
    const { user, onSubmit } = setup();
    await user.click(send());

    await user.type(field(), 'Hi');
    expect(field()).toBeValid();

    await user.click(send());
    expect(onSubmit).toHaveBeenCalledWith('Hi');
  });
});

describe('CommentForm for a reply', () => {
  function setupReply() {
    const onSubmit = vi.fn();
    render(
      <CommentForm
        author={author}
        label="Reply to amyrobson"
        submitLabel="Reply"
        replyingTo="amyrobson"
        initialText="@amyrobson "
        autoFocus
        onSubmit={onSubmit}
      />,
    );
    return { user: userEvent.setup(), onSubmit };
  }
  const reply = () => screen.getByRole('button', { name: 'Reply' });

  it('starts with the cursor after the mention', async () => {
    const { user, onSubmit } = setupReply();

    await user.keyboard('Thanks!');
    await user.click(reply());

    expect(onSubmit).toHaveBeenCalledWith('@amyrobson Thanks!');
  });

  it('asks for more than the mention', async () => {
    const { user, onSubmit } = setupReply();

    await user.click(reply());

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBeInvalid();
  });
});
