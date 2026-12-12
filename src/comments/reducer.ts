import { sortByScore, type Discussion, type Post, type Vote } from './discussion';

export type Action =
  { type: 'loaded'; discussion: Discussion } | { type: 'voted'; id: number; vote: Vote };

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
  }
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
