import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { dataFile, mockFetch } from './test/fixtures';

/** The card that shows this text */
function card(text: string) {
  const match = screen.getAllByRole('article').find((item) => item.textContent.includes(text));
  if (!match) throw new Error(`No card with "${text}"`);
  return match;
}

/** Usernames in the order of the page, replies included */
const authors = () =>
  screen.getAllByRole('article').map((item) => item.getAttribute('aria-label')?.split(' ').at(-1));

/** Renders the real app and waits for the comments. Only fetch is replaced. */
async function openApp() {
  const user = userEvent.setup();
  mockFetch(dataFile);
  render(<App />);
  await screen.findAllByRole('article');
  return user;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('reading', () => {
  it('shows the comments by score, each with its replies by date', async () => {
    await openApp();

    expect(authors()).toEqual(['amyrobson', 'maxblagun', 'ramsesmiron', 'juliusomo']);
  });

  it('nests the replies under their comment', async () => {
    await openApp();

    const replies = screen.getByRole('list', { name: 'Replies to maxblagun' });

    expect(within(replies).getAllByRole('article')).toHaveLength(2);
    expect(screen.getAllByRole('list', { name: /^Replies/ })).toHaveLength(1);
  });

  it('shows who wrote a reply, when, and to whom', async () => {
    await openApp();

    const reply = within(card('Focus on the fundamentals first.'));

    expect(reply.getByText('ramsesmiron')).toBeInTheDocument();
    expect(reply.getByText('1 week ago')).toBeInTheDocument();
    expect(reply.getByText('@maxblagun')).toBeInTheDocument();
  });

  it('marks only your own posts', async () => {
    await openApp();

    expect(within(card("I couldn't agree more.")).getByText('you')).toBeInTheDocument();
    expect(screen.getAllByText('you')).toHaveLength(1);
  });

  it('says that the comments are loading', async () => {
    mockFetch(dataFile);
    render(<App />);

    expect(screen.getByText('Loading comments…')).toBeInTheDocument();

    await screen.findAllByRole('article');
    expect(screen.queryByText('Loading comments…')).not.toBeInTheDocument();
  });

  it('offers another try when the comments fail to load', async () => {
    const user = userEvent.setup();
    mockFetch('Not found', { status: 404 });
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent("The comments couldn't be loaded.");

    mockFetch(dataFile);
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findAllByRole('article')).toHaveLength(4);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the ages from data.json unchanged, however long loading takes', async () => {
    let time = Date.now();
    vi.spyOn(Date, 'now').mockImplementation(() => (time += 1000));

    await openApp();

    expect(screen.getAllByText(/ago$/).map((date) => date.textContent)).toEqual([
      '1 month ago',
      '2 weeks ago',
      '1 week ago',
      '2 days ago',
    ]);
  });

  it('keeps the dates up to date while the page is open', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await openApp();

    act(() => {
      vi.advanceTimersByTime(24 * 60 * 60 * 1000);
    });
    vi.useRealTimers();

    expect(within(card("I couldn't agree more.")).getByText('3 days ago')).toBeInTheDocument();
  });
});

describe('voting', () => {
  const vote = (text: string, name: 'Upvote' | 'Downvote') =>
    within(card(text)).getByRole('button', { name });

  it('counts one vote per comment, which can be changed and taken back', async () => {
    const user = await openApp();
    const comment = within(card('Impressive!'));
    expect(comment.getByText('12')).toBeInTheDocument();

    await user.click(vote('Impressive!', 'Upvote'));
    expect(comment.getByText('13')).toBeInTheDocument();

    await user.click(vote('Impressive!', 'Downvote'));
    expect(comment.getByText('11')).toBeInTheDocument();

    await user.click(vote('Impressive!', 'Downvote'));
    expect(comment.getByText('12')).toBeInTheDocument();
  });

  it('votes on a reply without changing its comment', async () => {
    const user = await openApp();

    await user.click(vote('Focus on the fundamentals first.', 'Upvote'));

    expect(within(card('Focus on the fundamentals first.')).getByText('2')).toBeInTheDocument();
    expect(within(card('How long have you been coding for?')).getByText('5')).toBeInTheDocument();
  });
});

describe('adding a comment', () => {
  const field = () => screen.getByRole('textbox', { name: 'Add a comment' });
  const send = () => screen.getByRole('button', { name: 'Send' });

  it('adds your comment after the others and empties the field', async () => {
    const user = await openApp();

    await user.type(field(), 'Great work!');
    await user.click(send());

    expect(authors()).toEqual(['amyrobson', 'maxblagun', 'ramsesmiron', 'juliusomo', 'juliusomo']);
    const added = within(card('Great work!'));
    expect(added.getByText('you')).toBeInTheDocument();
    expect(added.getByText('just now')).toBeInTheDocument();
    expect(added.getByText('0')).toBeInTheDocument();
    expect(field()).toHaveValue('');
  });

  it('tells screen readers about the new comment', async () => {
    const user = await openApp();

    await user.type(field(), 'One');
    await user.click(send());

    expect(await screen.findByText('Comment added')).toBeInTheDocument();
  });

  it('adds nothing when the field is empty', async () => {
    const user = await openApp();

    await user.click(send());

    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(field()).toHaveFocus();
  });
});

describe('replying', () => {
  const replyButton = (text: string) => within(card(text)).getByRole('button', { name: 'Reply' });
  const field = (username: string) => screen.getByRole('textbox', { name: `Reply to ${username}` });

  /** Both the card and its form have a button called Reply; this is the one in the form */
  const submit = (username: string) =>
    within(field(username).closest('form')!).getByRole('button', { name: 'Reply' });

  it('adds the reply below the other replies to that comment', async () => {
    const user = await openApp();

    await user.click(replyButton('How long have you been coding for?'));
    await user.type(field('maxblagun'), 'Ten years');
    await user.click(submit('maxblagun'));

    const replies = within(screen.getByRole('list', { name: 'Replies to maxblagun' }));
    const last = within(replies.getAllByRole('article').at(-1)!);
    expect(replies.getAllByRole('article')).toHaveLength(3);
    expect(last.getByText('Ten years')).toBeInTheDocument();
    expect(last.getByText('@maxblagun')).toBeInTheDocument();
    expect(last.getByText('you')).toBeInTheDocument();
    expect(await screen.findByText('Reply added')).toBeInTheDocument();
  });

  it('keeps a reply to a reply in the same list', async () => {
    const user = await openApp();

    await user.click(replyButton('Focus on the fundamentals first.'));
    await user.type(field('ramsesmiron'), 'Good point');
    await user.click(submit('ramsesmiron'));

    expect(authors()).toEqual(['amyrobson', 'maxblagun', 'ramsesmiron', 'juliusomo', 'juliusomo']);
    expect(within(card('Good point')).getByText('@ramsesmiron')).toBeInTheDocument();
  });

  it('closes the form after a reply and returns the focus to its button', async () => {
    const user = await openApp();

    await user.click(replyButton('Impressive!'));
    expect(replyButton('Impressive!')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('Agreed');
    await user.click(submit('amyrobson'));

    expect(screen.queryByRole('textbox', { name: 'Reply to amyrobson' })).not.toBeInTheDocument();
    expect(replyButton('Impressive!')).toHaveFocus();
    expect(replyButton('Impressive!')).toHaveAttribute('aria-expanded', 'false');
  });

  it('connects the open form to the button that controls it', async () => {
    const user = await openApp();
    expect(replyButton('Impressive!')).not.toHaveAttribute('aria-controls');

    await user.click(replyButton('Impressive!'));

    const form = field('amyrobson').closest('form')!;
    expect(form.id).not.toBe('');
    expect(replyButton('Impressive!')).toHaveAttribute('aria-controls', form.id);
  });

  it('closes the form without replying when Reply is pressed again', async () => {
    const user = await openApp();

    await user.click(replyButton('Impressive!'));
    await user.click(replyButton('Impressive!'));

    expect(screen.queryByRole('textbox', { name: 'Reply to amyrobson' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });

  it("offers Reply on other people's posts only", async () => {
    await openApp();

    expect(screen.getAllByRole('button', { name: 'Reply' })).toHaveLength(3);
    expect(
      within(card("I couldn't agree more.")).queryByRole('button', { name: 'Reply' }),
    ).not.toBeInTheDocument();
  });
});

describe('editing', () => {
  const editButton = () => screen.getByRole('button', { name: 'Edit' });
  const field = () => screen.getByRole('textbox', { name: 'Edit your reply' });
  const update = () => screen.getByRole('button', { name: 'Update' });

  it('replaces the text of your reply', async () => {
    const user = await openApp();

    await user.click(editButton());
    expect(field()).toHaveValue("@ramsesmiron I couldn't agree more.");
    await user.type(field(), ' Really!');
    await user.click(update());

    const reply = within(card("I couldn't agree more. Really!"));
    expect(reply.getByText('@ramsesmiron')).toBeInTheDocument();
    expect(reply.getByText('2 days ago')).toBeInTheDocument();
    expect(await screen.findByText('Comment updated')).toBeInTheDocument();
  });

  it('closes the form after the update and returns the focus to Edit', async () => {
    const user = await openApp();

    await user.click(editButton());
    expect(field()).toHaveFocus();
    await user.click(update());

    expect(screen.queryByRole('textbox', { name: 'Edit your reply' })).not.toBeInTheDocument();
    expect(editButton()).toHaveFocus();
  });

  it('keeps the old text when Edit is pressed again', async () => {
    const user = await openApp();

    await user.click(editButton());
    await user.clear(field());
    await user.click(editButton());

    expect(card("I couldn't agree more.")).toBeInTheDocument();
  });

  it('does not save an empty reply', async () => {
    const user = await openApp();

    await user.click(editButton());
    await user.clear(field());
    await user.click(update());

    expect(field()).toBeInvalid();
  });

  it('drops the mention when you remove it', async () => {
    const user = await openApp();

    await user.click(editButton());
    await user.clear(field());
    await user.type(field(), 'No names');
    await user.click(update());

    expect(within(card('No names')).queryByText('@ramsesmiron')).not.toBeInTheDocument();
  });

  it('edits a comment you just added', async () => {
    const user = await openApp();
    await user.type(screen.getByRole('textbox', { name: 'Add a comment' }), 'Helo');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    await user.click(within(card('Helo')).getByRole('button', { name: 'Edit' }));
    const edit = screen.getByRole('textbox', { name: 'Edit your comment' });
    await user.clear(edit);
    await user.type(edit, 'Hello');
    await user.click(update());

    expect(card('Hello')).toHaveAccessibleName('Comment by juliusomo');
  });

  it('offers Edit on your own posts only', async () => {
    await openApp();

    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(1);
    expect(within(card("I couldn't agree more.")).getByRole('button', { name: 'Edit' })).toBe(
      editButton(),
    );
  });
});

describe('deleting', () => {
  const deleteButton = () => screen.getByRole('button', { name: 'Delete' });
  const dialog = () => screen.queryByRole('dialog', { name: 'Delete comment' });

  it('asks first, then deletes your reply', async () => {
    const user = await openApp();

    await user.click(deleteButton());
    expect(dialog()).toHaveAccessibleDescription(/can't be undone/);
    expect(screen.getAllByRole('article')).toHaveLength(4);
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(authors()).toEqual(['amyrobson', 'maxblagun', 'ramsesmiron']);
    expect(dialog()).not.toBeInTheDocument();
    expect(await screen.findByText('Comment deleted')).toBeInTheDocument();
  });

  it('moves the focus to the heading, because the Delete button is gone', async () => {
    const user = await openApp();

    await user.click(deleteButton());
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(screen.getByRole('heading', { name: 'Comments' })).toHaveFocus();
  });

  it('keeps the reply when you cancel', async () => {
    const user = await openApp();

    await user.click(deleteButton());
    await user.click(screen.getByRole('button', { name: 'No, cancel' }));

    expect(dialog()).not.toBeInTheDocument();
    expect(card("I couldn't agree more.")).toBeInTheDocument();
  });

  it('deletes a comment you just added, and only that one', async () => {
    const user = await openApp();
    await user.type(screen.getByRole('textbox', { name: 'Add a comment' }), 'Oops');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    await user.click(within(card('Oops')).getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(screen.queryByText('Oops')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });

  it('offers Delete on your own posts only', async () => {
    await openApp();

    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);
    expect(card("I couldn't agree more.")).toContainElement(deleteButton());
  });
});

describe('coming back later', () => {
  /** Closes the app and opens it again, as a reload does. There is nothing to fetch this time */
  async function reload() {
    cleanup();
    const fetch = mockFetch('Not found', { status: 404 }).mockClear();
    render(<App />);
    await screen.findAllByRole('article');
    expect(fetch).not.toHaveBeenCalled();
  }

  it('still has your new comment and not the one you deleted', async () => {
    const user = await openApp();
    await user.type(screen.getByRole('textbox', { name: 'Add a comment' }), 'Great work!');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await user.click(
      within(card("I couldn't agree more.")).getByRole('button', { name: 'Delete' }),
    );
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    await reload();

    expect(authors()).toEqual(['amyrobson', 'maxblagun', 'ramsesmiron', 'juliusomo']);
    expect(card('Great work!')).toBeInTheDocument();
  });

  it('remembers your vote', async () => {
    const user = await openApp();
    await user.click(within(card('Impressive!')).getByRole('button', { name: 'Upvote' }));

    await reload();

    expect(within(card('Impressive!')).getByText('13')).toBeInTheDocument();
    expect(within(card('Impressive!')).getByRole('button', { name: 'Upvote' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('sorts by the new scores only after the reload', async () => {
    const close = structuredClone(dataFile);
    close.comments[0].score = 12;
    close.comments[1].score = 12;
    const user = userEvent.setup();
    mockFetch(close);
    render(<App />);
    await screen.findAllByRole('article');
    expect(authors().slice(0, 2)).toEqual(['maxblagun', 'ramsesmiron']);

    await user.click(within(card('Impressive!')).getByRole('button', { name: 'Upvote' }));
    expect(authors()[0]).toBe('maxblagun');

    await reload();
    expect(authors()[0]).toBe('amyrobson');
  });
});
