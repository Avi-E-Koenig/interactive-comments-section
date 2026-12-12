import type { Comment, Reply, User, Vote } from '../../comments/discussion';
import { CommentCard } from '../CommentCard/CommentCard';
import './CommentThread.css';

interface CommentThreadProps {
  comment: Comment;
  currentUser: User;
  now: number;
  onVote: (id: number, vote: Vote) => void;
  onReply: (id: number, content: string) => void;
  onEdit: (id: number, content: string) => void;
  onDelete: (id: number) => void;
}

/** A comment with its replies. Tells the app which of them was used */
export function CommentThread({
  comment,
  currentUser,
  now,
  onVote,
  onReply,
  onEdit,
  onDelete,
}: CommentThreadProps) {
  const renderCard = (post: Comment | Reply) => (
    <CommentCard
      post={post}
      currentUser={currentUser}
      now={now}
      onVote={(vote) => onVote(post.id, vote)}
      onReply={(content) => onReply(post.id, content)}
      onEdit={(content) => onEdit(post.id, content)}
      onDelete={() => onDelete(post.id)}
    />
  );

  return (
    <div className="comment-thread">
      {renderCard(comment)}
      {comment.replies.length > 0 && (
        <ul className="comment-thread__replies" aria-label={`Replies to ${comment.user.username}`}>
          {comment.replies.map((reply) => (
            <li key={reply.id}>{renderCard(reply)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
