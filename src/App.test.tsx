import { act, render, screen, within } from '@testing-library/react';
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

  it('tells screen readers about every new comment', async () => {
    const user = await openApp();

    await user.type(field(), 'One');
    await user.click(send());
    const first = screen.getByText('Comment added');

    await user.type(field(), 'Two');
    await user.click(send());

    // A new element: repeating the same text in the old one would stay silent
    expect(first).not.toBeInTheDocument();
    expect(screen.getByText('Comment added')).toBeInTheDocument();
  });

  it('adds nothing when the field is empty', async () => {
    const user = await openApp();

    await user.click(send());

    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(field()).toHaveFocus();
  });
});
