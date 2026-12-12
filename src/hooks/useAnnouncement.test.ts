import { act, renderHook } from '@testing-library/react';
import { useAnnouncement } from './useAnnouncement';

function setup() {
  const { result } = renderHook(() => useAnnouncement());
  return {
    text: () => result.current.announcement,
    announce: (text: string) => act(() => result.current.announce(text)),
    wait: (ms: number) => act(() => vi.advanceTimersByTime(ms)),
  };
}

describe('useAnnouncement', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits for a focus move to finish before it shows the message', () => {
    const { text, announce, wait } = setup();

    announce('Reply added');
    expect(text()).toBe('');

    wait(200);
    expect(text()).toBe('Reply added');
  });

  it('clears the message, so that it can be repeated and is never read late', () => {
    const { text, announce, wait } = setup();

    announce('Reply added');
    wait(1200);
    expect(text()).toBe('');

    announce('Reply added');
    wait(200);
    expect(text()).toBe('Reply added');
  });

  it('lets a new message replace one that is still waiting', () => {
    const { text, announce, wait } = setup();

    announce('Reply added');
    wait(100);
    announce('Comment deleted');
    wait(100);
    expect(text()).toBe('');

    wait(100);
    expect(text()).toBe('Comment deleted');
  });

  it('gives a new message its full time', () => {
    const { text, announce, wait } = setup();

    announce('Reply added');
    wait(1100);
    announce('Comment deleted');
    wait(200);

    expect(text()).toBe('Comment deleted');
  });
});
