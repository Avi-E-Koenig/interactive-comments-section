import { useRef, useState } from 'react';
import { timeAgo } from '../../comments/dates';
import {
  totalScore,
  type Comment,
  type Reply,
  type User,
  type Vote,
} from '../../comments/discussion';
import { splitMention } from '../../comments/mention';
import { Avatar } from '../Avatar/Avatar';
import { CommentForm } from '../CommentForm/CommentForm';
import { Icon } from '../Icon/Icon';
import { VoteControl } from '../VoteControl/VoteControl';
import './CommentCard.css';

interface CommentCardProps {
  post: Comment | Reply;
  currentUser: User;
  now: number;
  onVote: (vote: Vote) => void;
  onReply: (content: string) => void;
}

/** One comment or reply, with the form to answer it */
export function CommentCard({ post, currentUser, now, onVote, onReply }: CommentCardProps) {
  const [isReplying, setIsReplying] = useState(false);
  const replyButton = useRef<HTMLButtonElement>(null);

  const { username } = post.user;
  const isOwn = username === currentUser.username;
  const isReply = 'replyingTo' in post;
  const { mention, rest } = isReply
    ? splitMention(post.content, post.replyingTo)
    : { mention: '', rest: post.content };

  function handleReply(content: string) {
    onReply(content);
    setIsReplying(false);
    replyButton.current?.focus();
  }

  return (
    <div className="comment-item">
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
          <time dateTime={new Date(post.createdAt).toISOString()}>
            {timeAgo(post.createdAt, now)}
          </time>
        </header>
        <p className="comment-card__content">
          {mention && <span className="comment-card__mention">{mention}</span>}
          {rest}
        </p>
        <div className="comment-card__vote">
          <VoteControl score={totalScore(post)} vote={post.vote} onVote={onVote} />
        </div>
        <div className="comment-card__actions">
          {!isOwn && (
            <button
              className="comment-card__action"
              type="button"
              aria-expanded={isReplying}
              onClick={() => setIsReplying(!isReplying)}
              ref={replyButton}
            >
              <Icon name="reply" />
              Reply
            </button>
          )}
        </div>
      </article>
      {isReplying && (
        <CommentForm
          author={currentUser}
          label={`Reply to ${username}`}
          submitLabel="Reply"
          initialText={`@${username} `}
          replyingTo={username}
          autoFocus
          onSubmit={handleReply}
        />
      )}
    </div>
  );
}
