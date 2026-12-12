import { parseAge } from './dates';
import type { Discussion, Post, User } from './discussion';

/** data.json has ages instead of dates, no votes, and the mention outside the text */
interface FilePost extends Omit<Post, 'createdAt' | 'vote'> {
  createdAt: string;
}

interface FileReply extends FilePost {
  replyingTo: string;
}

interface DataFile {
  currentUser: User;
  comments: (FilePost & { replies: FileReply[] })[];
}

export async function fetchDiscussion(now: number): Promise<Discussion> {
  const response = await fetch('./data.json');
  if (!response.ok) throw new Error(`data.json: ${response.status}`);
  const { currentUser, comments }: DataFile = await response.json();

  return {
    currentUser,
    comments: comments.map((comment) => ({
      ...comment,
      createdAt: parseAge(comment.createdAt, now),
      vote: 0,
      replies: comment.replies.map((reply) => ({
        ...reply,
        content: `@${reply.replyingTo} ${reply.content}`,
        createdAt: parseAge(reply.createdAt, now),
        vote: 0,
      })),
    })),
  };
}
