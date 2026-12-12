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
