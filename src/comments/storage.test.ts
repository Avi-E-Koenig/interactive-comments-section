import type { Discussion } from './discussion';
import { readSaved, save } from './storage';

const user = { username: 'juliusomo', image: { png: '', webp: '' } };

function discussion(...scores: number[]): Discussion {
  return {
    currentUser: user,
    comments: scores.map((score, index) => ({
      id: index + 1,
      content: 'Hello',
      createdAt: 1000,
      score,
      vote: 0,
      user,
      replies: [],
    })),
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

it('reads back what was saved', () => {
  save(discussion(5));

  expect(readSaved()).toEqual(discussion(5));
});

it('orders the comments by score when reading', () => {
  save(discussion(1, 9));

  expect(readSaved()?.comments.map(({ score }) => score)).toEqual([9, 1]);
});

it('finds nothing on the first visit', () => {
  expect(readSaved()).toBeNull();
});

it.each([
  '{broken',
  'null',
  '{}',
  '{"comments":"none","currentUser":{}}',
  '{"currentUser":{}}',
  '{"comments":[]}',
])('ignores saved data it cannot use: %s', (text) => {
  save(discussion(5));
  localStorage.setItem(localStorage.key(0)!, text);

  expect(readSaved()).toBeNull();
});

it('carries on when the browser refuses to save', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full', 'QuotaExceededError');
  });

  expect(() => save(discussion(5))).not.toThrow();
});

describe('saved data with one damaged part', () => {
  const reply = { ...discussion(1).comments[0], id: 9, replyingTo: 'amyrobson' };
  const valid = () => {
    const saved = discussion(5);
    saved.comments[0].replies = [{ ...reply }];
    return saved;
  };

  it('reads the same data when nothing is damaged', () => {
    save(valid());

    expect(readSaved()).toEqual(valid());
  });

  it.each<[string, (saved: any) => void]>([
    ['the current user has no image', (saved) => delete saved.currentUser.image],
    ['a comment is null', (saved) => (saved.comments[0] = null)],
    ['a comment has no user', (saved) => delete saved.comments[0].user],
    ['a comment has no replies', (saved) => delete saved.comments[0].replies],
    ['an id is text', (saved) => (saved.comments[0].id = '1')],
    ['a content is missing', (saved) => delete saved.comments[0].content],
    ['a date is missing', (saved) => delete saved.comments[0].createdAt],
    ['a score is text', (saved) => (saved.comments[0].score = '5')],
    ['a vote counts double', (saved) => (saved.comments[0].vote = 2)],
    ['a reply answers nobody', (saved) => delete saved.comments[0].replies[0].replyingTo],
    ['a reply has no user', (saved) => delete saved.comments[0].replies[0].user],
  ])('is ignored when %s', (_, damage) => {
    const saved = structuredClone(valid());
    damage(saved);
    save(saved);

    expect(readSaved()).toBeNull();
  });
});
