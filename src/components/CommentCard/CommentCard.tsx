import { timeAgo } from '../../comments/dates';
import type { Comment, Reply } from '../../comments/discussion';
import { splitMention } from '../../comments/mention';
import { Avatar } from '../Avatar/Avatar';
import './CommentCard.css';

interface CommentCardProps {
  post: Comment | Reply;
  isOwn: boolean;
  now: number;
}

export function CommentCard({ post, isOwn, now }: CommentCardProps) {
  const { username } = post.user;
  const isReply = 'replyingTo' in post;
  const { mention, rest } = isReply
    ? splitMention(post.content, post.replyingTo)
    : { mention: '', rest: post.content };

  return (
    <article
      className="comment-card"
      aria-label={`${isReply ? 'Reply' : 'Comment'} by ${username}`}
    >
      <header className="comment-card__header">
        <Avatar user={post.user} />
        <p className="comment-card__author">
          <span className="comment-card__name">{username}</span>
          {isOwn && <span className="comment-card__badge">you</span>}
        </p>
        <time dateTime={new Date(post.createdAt).toISOString()}>{timeAgo(post.createdAt, now)}</time>
      </header>
      <p className="comment-card__content">
        {mention && <span className="comment-card__mention">{mention}</span>}
        {rest}
      </p>
    </article>
  );
}
