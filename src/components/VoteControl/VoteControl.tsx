import type { Vote } from '../../comments/discussion';
import { Icon } from '../Icon/Icon';
import './VoteControl.css';

interface VoteControlProps {
  score: number;
  vote: Vote;
  onVote: (vote: Vote) => void;
}

export function VoteControl({ score, vote, onVote }: VoteControlProps) {
  return (
    <div className="vote-control" role="group" aria-label="Vote">
      <button
        className="vote-control__button"
        type="button"
        aria-label="Upvote"
        aria-pressed={vote === 1}
        onClick={() => onVote(1)}
      >
        <Icon name="plus" />
      </button>
      {/* Live, so screen readers hear the new score after a vote */}
      <p className="vote-control__score" aria-live="polite">
        {score}
      </p>
      <button
        className="vote-control__button"
        type="button"
        aria-label="Downvote"
        aria-pressed={vote === -1}
        onClick={() => onVote(-1)}
      >
        <Icon name="minus" />
      </button>
    </div>
  );
}
