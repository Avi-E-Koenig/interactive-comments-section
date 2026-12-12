import { dataFile, mockFetch } from '../test/fixtures';
import { fetchDiscussion } from './fetchDiscussion';

const NOW = Date.UTC(2026, 11, 12);
const DAY = 24 * 60 * 60 * 1000;

describe('fetchDiscussion', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('reads the current user and the comments from data.json', async () => {
    const fetch = mockFetch(dataFile);

    const discussion = await fetchDiscussion(NOW);

    expect(fetch).toHaveBeenCalledWith('./data.json');
    expect(discussion.currentUser).toEqual(dataFile.currentUser);
    expect(discussion.comments).toHaveLength(2);
  });

  it('turns the ages of comments and replies into dates', async () => {
    mockFetch(dataFile);

    const { comments } = await fetchDiscussion(NOW);

    expect(comments[0].createdAt).toBe(NOW - 14 * DAY);
    expect(comments[0].replies.map((reply) => reply.createdAt)).toEqual([
      NOW - 7 * DAY,
      NOW - 2 * DAY,
    ]);
  });

  it('puts the mention in the text of each reply', async () => {
    mockFetch(dataFile);

    const { comments } = await fetchDiscussion(NOW);

    expect(comments[0].replies[0].content).toBe('@maxblagun Focus on the fundamentals first.');
  });

  it('starts without votes', async () => {
    mockFetch(dataFile);

    const { comments } = await fetchDiscussion(NOW);

    expect(comments[0].vote).toBe(0);
    expect(comments[0].replies[0].vote).toBe(0);
  });

  it('fails when the server answers with an error', async () => {
    mockFetch('Not found', { status: 404 });

    await expect(fetchDiscussion(NOW)).rejects.toThrow('data.json: 404');
  });
});
