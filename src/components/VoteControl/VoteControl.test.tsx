import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VoteControl } from './VoteControl';

const upvote = () => screen.getByRole('button', { name: 'Upvote' });
const downvote = () => screen.getByRole('button', { name: 'Downvote' });

describe('VoteControl', () => {
  it('shows the score', () => {
    render(<VoteControl score={12} vote={0} onVote={vi.fn()} />);

    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it.each([
    { vote: 0, up: 'false', down: 'false' },
    { vote: 1, up: 'true', down: 'false' },
    { vote: -1, up: 'false', down: 'true' },
  ] as const)('marks the pressed button for a vote of $vote', ({ vote, up, down }) => {
    render(<VoteControl score={12} vote={vote} onVote={vi.fn()} />);

    expect(upvote()).toHaveAttribute('aria-pressed', up);
    expect(downvote()).toHaveAttribute('aria-pressed', down);
  });

  it('reports which button was pressed', async () => {
    const user = userEvent.setup();
    const onVote = vi.fn();
    render(<VoteControl score={12} vote={0} onVote={onVote} />);

    await user.click(upvote());
    expect(onVote).toHaveBeenLastCalledWith(1);

    await user.click(downvote());
    expect(onVote).toHaveBeenLastCalledWith(-1);
    expect(onVote).toHaveBeenCalledTimes(2);
  });
});
