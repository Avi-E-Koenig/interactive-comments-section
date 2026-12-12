import { sortByScore, type Discussion, type Post, type Vote } from './discussion';

export type Action =
  | { type: 'loaded'; discussion: Discussion }
  | { type: 'voted'; id: number; vote: Vote }
  | { type: 'commentAdded'; content: string; createdAt: number }
  | { type: 'replyAdded'; to: number; content: string; createdAt: number }
  | { type: 'edited'; id: number; content: string }
  | { type: 'deleted'; id: number };

/** The state is null until the comments have loaded */
export function reducer(state: Discussion | null, action: Action): Discussion | null {
  if (action.type === 'loaded') {
    // The only time comments are ordered: a vote doesn't move a card while someone is using it
    return { ...action.discussion, comments: sortByScore(action.discussion.comments) };
  }
  if (state === null) return state;

  switch (action.type) {
    case 'voted':
      return updatePost(state, action.id, (post) => ({
        vote: post.vote === action.vote ? 0 : action.vote,
      }));
    case 'edited':
      return updatePost(state, action.id, () => ({ content: action.content }));
    case 'deleted': {
      const isKept = ({ id }: Post) => id !== action.id;
      return {
        ...state,
        comments: state.comments
          .filter(isKept)
          .map((comment) => ({ ...comment, replies: comment.replies.filter(isKept) })),
      };
    }
    case 'commentAdded':
      return {
        ...state,
        comments: [...state.comments, { ...newPost(state, action), replies: [] }],
      };
    case 'replyAdded':
      return {
        ...state,
        comments: state.comments.map((comment) => {
          const target = [comment, ...comment.replies].find(({ id }) => id === action.to);
          if (!target) return comment;
          const reply = { ...newPost(state, action), replyingTo: target.user.username };
          return { ...comment, replies: [...comment.replies, reply] };
        }),
      };
  }
}

function newPost(
  { currentUser, comments }: Discussion,
  { content, createdAt }: { content: string; createdAt: number },
): Post {
  const ids = comments.flatMap(({ id, replies }) => [id, ...replies.map((reply) => reply.id)]);
  return { id: Math.max(0, ...ids) + 1, content, createdAt, score: 0, vote: 0, user: currentUser };
}

/** Changes one comment or reply; ids are unique across both */
function updatePost(
  state: Discussion,
  id: number,
  change: (post: Post) => Partial<Post>,
): Discussion {
  const update = <T extends Post>(post: T): T =>
    post.id === id ? { ...post, ...change(post) } : post;

  return {
    ...state,
    comments: state.comments.map((comment) => ({
      ...update(comment),
      replies: comment.replies.map(update),
    })),
  };
}
