import type { Comment, Discussion, Post, Reply } from './discussion';
import { reducer } from './reducer';

const me = user('juliusomo');
const amy = user('amyrobson');

function user(username: string) {
  return { username, image: { png: '', webp: '' } };
}

function post(id: number, changes: Partial<Post> = {}): Post {
  return { id, content: `post ${id}`, createdAt: 0, score: 5, vote: 0, user: amy, ...changes };
}

const replies: Reply[] = [
  { ...post(3), replyingTo: 'amyrobson' },
  { ...post(4, { user: me }), replyingTo: 'amyrobson' },
];
const comments: Comment[] = [
  { ...post(1), replies: [] },
  { ...post(2), replies },
];
const state: Discussion = { currentUser: me, comments };

const reduce = (action: Parameters<typeof reducer>[1], from = state) => reducer(from, action)!;

describe('loaded', () => {
  it('orders the comments by score, but not the replies', () => {
    const discussion = {
      currentUser: me,
      comments: [
        { ...post(1, { score: 1 }), replies: [] },
        {
          ...post(2, { score: 9 }),
          replies: [replies[0], { ...replies[1], score: 99 }],
        },
      ],
    };

    const loaded = reducer(null, { type: 'loaded', discussion })!;

    expect(loaded.comments.map(({ id }) => id)).toEqual([2, 1]);
    expect(loaded.comments[0].replies.map(({ id }) => id)).toEqual([3, 4]);
  });
});

it('ignores everything else until the comments have loaded', () => {
  expect(reducer(null, { type: 'voted', id: 1, vote: 1 })).toBeNull();
});

describe('voted', () => {
  it('stores a vote on a comment', () => {
    expect(reduce({ type: 'voted', id: 1, vote: 1 }).comments[0].vote).toBe(1);
  });

  it('stores a vote on a reply and leaves the others alone', () => {
    const { comments } = reduce({ type: 'voted', id: 3, vote: -1 });

    expect(comments[1].replies.map(({ vote }) => vote)).toEqual([-1, 0]);
    expect(comments.map(({ vote }) => vote)).toEqual([0, 0]);
  });

  it('takes the vote back when it is given again', () => {
    const voted = reduce({ type: 'voted', id: 1, vote: 1 });

    expect(reduce({ type: 'voted', id: 1, vote: 1 }, voted).comments[0].vote).toBe(0);
  });

  it('replaces an upvote with a downvote', () => {
    const voted = reduce({ type: 'voted', id: 1, vote: 1 });

    expect(reduce({ type: 'voted', id: 1, vote: -1 }, voted).comments[0].vote).toBe(-1);
  });

  it('keeps the order of the comments', () => {
    const { comments } = reduce({ type: 'voted', id: 2, vote: 1 });

    expect(comments.map(({ id }) => id)).toEqual([1, 2]);
  });
});

describe('commentAdded', () => {
  const added = () => reduce({ type: 'commentAdded', content: 'Hello', createdAt: 99 }).comments;

  it('adds a comment by the current user at the end', () => {
    expect(added()).toHaveLength(3);
    expect(added()[2]).toEqual({
      id: 5,
      content: 'Hello',
      createdAt: 99,
      score: 0,
      vote: 0,
      user: me,
      replies: [],
    });
  });

  it('starts with id 1 when there are no posts', () => {
    const empty = { currentUser: me, comments: [] };

    const { comments } = reduce({ type: 'commentAdded', content: 'First', createdAt: 0 }, empty);

    expect(comments[0].id).toBe(1);
  });
});

describe('replyAdded', () => {
  const reply = (to: number) =>
    reduce({ type: 'replyAdded', to, content: '@amyrobson Hi', createdAt: 99 }).comments;

  it('adds a reply to a comment after the replies it already has', () => {
    const { replies } = reply(2)[1];

    expect(replies.map(({ id }) => id)).toEqual([3, 4, 5]);
    expect(replies[2]).toEqual({
      id: 5,
      content: '@amyrobson Hi',
      createdAt: 99,
      score: 0,
      vote: 0,
      user: me,
      replyingTo: 'amyrobson',
    });
  });

  it('adds a reply to a reply at the same level', () => {
    const comments = reply(3);

    expect(comments[1].replies.map(({ id }) => id)).toEqual([3, 4, 5]);
    expect(comments[0].replies).toEqual([]);
  });
});

describe('edited', () => {
  it('changes only the text of a comment', () => {
    const { comments } = reduce({ type: 'edited', id: 1, content: 'New text' });

    expect(comments[0]).toEqual({ ...state.comments[0], content: 'New text' });
    expect(comments[1]).toEqual(state.comments[1]);
  });

  it('changes a reply', () => {
    const { comments } = reduce({ type: 'edited', id: 4, content: 'New text' });

    expect(comments[1].replies.map(({ content }) => content)).toEqual(['post 3', 'New text']);
  });
});

describe('deleted', () => {
  it('removes a reply and keeps the rest', () => {
    const { comments } = reduce({ type: 'deleted', id: 4 });

    expect(comments).toHaveLength(2);
    expect(comments[1].replies.map(({ id }) => id)).toEqual([3]);
  });

  it('removes a comment together with its replies', () => {
    const { comments } = reduce({ type: 'deleted', id: 2 });

    expect(comments.map(({ id }) => id)).toEqual([1]);
  });
});
