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
