export interface User {
  username: string;
  image: { png: string; webp: string };
}

export type Vote = -1 | 0 | 1;

/** What comments and replies have in common */
export interface Post {
  id: number;
  content: string;
  /** Milliseconds, as from Date.now() */
  createdAt: number;
  /** Everyone else's votes; your own is kept apart so it can be changed or taken back */
  score: number;
  vote: Vote;
  user: User;
}

export interface Reply extends Post {
  /** The content starts with @replyingTo, unless the writer removed it */
  replyingTo: string;
}

export interface Comment extends Post {
  replies: Reply[];
}

export interface Discussion {
  currentUser: User;
  comments: Comment[];
}

export function totalScore({ score, vote }: Post): number {
  return score + vote;
}

export function sortByScore(comments: Comment[]): Comment[] {
  return comments.toSorted((a, b) => totalScore(b) - totalScore(a));
}
