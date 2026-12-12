import { useId, useRef, useState } from 'react';
import { timeAgo } from '../../comments/dates';
import {
  totalScore,
  type Comment,
  type Reply,
  type User,
  type Vote,
} from '../../comments/discussion';
import { splitMention } from '../../comments/mention';
import { ActionButton } from '../ActionButton/ActionButton';
import { Avatar } from '../Avatar/Avatar';
import { CommentForm } from '../CommentForm/CommentForm';
import { VoteControl } from '../VoteControl/VoteControl';
import './CommentCard.css';

interface CommentCardProps {
  post: Comment | Reply;
  currentUser: User;
  now: number;
  onVote: (vote: Vote) => void;
  onReply: (content: string) => void;
  onEdit: (content: string) => void;
  onDelete: () => void;
}

/** One comment or reply, with the forms to answer or edit it */
export function CommentCard({
  post,
  currentUser,
  now,
  onVote,
  onReply,
  onEdit,
  onDelete,
}: CommentCardProps) {
  // Your own posts have an edit form, the others a reply form. Never both
  const [isFormOpen, setIsFormOpen] = useState(false);
  const formId = useId();
  const formButton = useRef<HTMLButtonElement>(null);

  const { username } = post.user;
  const isOwn = username === currentUser.username;
  const isReply = 'replyingTo' in post;
  const { mention, rest } = isReply
    ? splitMention(post.content, post.replyingTo)
    : { mention: '', rest: post.content };

  function handleSubmit(content: string) {
    if (isOwn) onEdit(content);
    else onReply(content);
    setIsFormOpen(false);
    formButton.current?.focus();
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
        {isOwn && isFormOpen ? (
          <div className="comment-card__content">
            <CommentForm
              id={formId}
              label={isReply ? 'Edit your reply' : 'Edit your comment'}
              submitLabel="Update"
              initialText={post.content}
              replyingTo={isReply ? post.replyingTo : undefined}
              autoFocus
              onSubmit={handleSubmit}
            />
          </div>
        ) : (
          <p className="comment-card__content">
            {mention && <span className="comment-card__mention">{mention}</span>}
            {rest}
          </p>
        )}
        <div className="comment-card__vote">
          <VoteControl score={totalScore(post)} vote={post.vote} onVote={onVote} />
        </div>
        <div className="comment-card__actions">
          {isOwn && (
            <ActionButton icon="delete" tone="danger" onClick={onDelete}>
              Delete
            </ActionButton>
          )}
          <ActionButton
            icon={isOwn ? 'edit' : 'reply'}
            aria-expanded={isFormOpen}
            aria-controls={isFormOpen ? formId : undefined}
            onClick={() => setIsFormOpen(!isFormOpen)}
            ref={formButton}
          >
            {isOwn ? 'Edit' : 'Reply'}
          </ActionButton>
        </div>
      </article>
      {!isOwn && isFormOpen && (
        <CommentForm
          id={formId}
          author={currentUser}
          label={`Reply to ${username}`}
          submitLabel="Reply"
          initialText={`@${username} `}
          replyingTo={username}
          autoFocus
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
