import { sortByScore, type Discussion } from './discussion';

export type Action = { type: 'loaded'; discussion: Discussion };

/** The state is null until the comments have loaded */
export function reducer(state: Discussion | null, action: Action): Discussion | null {
  switch (action.type) {
    case 'loaded':
      // The only time comments are ordered: a vote doesn't move a card while someone is using it
      return { ...action.discussion, comments: sortByScore(action.discussion.comments) };
    default:
      return state;
  }
}
