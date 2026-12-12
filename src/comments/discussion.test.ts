import { sortByScore, totalScore, type Comment, type Vote } from './discussion';

function comment(id: number, score: number, vote: Vote = 0): Comment {
  const user = { username: 'amyrobson', image: { png: '', webp: '' } };
  return { id, score, vote, user, content: '', createdAt: 0, replies: [] };
}

describe('totalScore', () => {
  it.each([
    { vote: 1, total: 6 },
    { vote: 0, total: 5 },
    { vote: -1, total: 4 },
  ] as const)('counts a vote of $vote', ({ vote, total }) => {
    expect(totalScore(comment(1, 5, vote))).toBe(total);
  });
});

describe('sortByScore', () => {
  const ids = (comments: Comment[]) => comments.map(({ id }) => id);

  it('puts the highest score first', () => {
    expect(ids(sortByScore([comment(1, 5), comment(2, 12), comment(3, 8)]))).toEqual([2, 3, 1]);
  });

  it('includes your own votes', () => {
    expect(ids(sortByScore([comment(1, 5), comment(2, 5, 1)]))).toEqual([2, 1]);
  });

  it('keeps the order of equal scores', () => {
    expect(ids(sortByScore([comment(1, 5), comment(2, 5)]))).toEqual([1, 2]);
  });
});
