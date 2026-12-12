import type { Comment, User, Vote } from '../../comments/discussion';
import { CommentCard } from '../CommentCard/CommentCard';
import './CommentThread.css';

interface CommentThreadProps {
  comment: Comment;
  currentUser: User;
  now: number;
  onVote: (id: number, vote: Vote) => void;
}

/** A comment with its replies */
export function CommentThread({ comment, currentUser, now, onVote }: CommentThreadProps) {
  const isOwn = (author: User) => author.username === currentUser.username;

  return (
    <div className="comment-thread">
      <CommentCard
        post={comment}
        isOwn={isOwn(comment.user)}
        now={now}
        onVote={(vote) => onVote(comment.id, vote)}
      />
      {comment.replies.length > 0 && (
        <ul className="comment-thread__replies" aria-label={`Replies to ${comment.user.username}`}>
          {comment.replies.map((reply) => (
            <li key={reply.id}>
              <CommentCard
                post={reply}
                isOwn={isOwn(reply.user)}
                now={now}
                onVote={(vote) => onVote(reply.id, vote)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
