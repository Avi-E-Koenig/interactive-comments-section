import { parseAge, timeAgo } from './dates';

const NOW = Date.UTC(2026, 11, 12, 12);
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('timeAgo', () => {
  it.each([
    { age: 0, text: 'just now' },
    { age: 59 * SECOND, text: 'just now' },
    { age: MINUTE, text: '1 minute ago' },
    { age: 59 * MINUTE, text: '59 minutes ago' },
    { age: HOUR, text: '1 hour ago' },
    { age: 23 * HOUR, text: '23 hours ago' },
    { age: DAY, text: '1 day ago' },
    { age: 6 * DAY, text: '6 days ago' },
    { age: 7 * DAY, text: '1 week ago' },
    { age: 13 * DAY, text: '1 week ago' },
    { age: 29 * DAY, text: '4 weeks ago' },
    { age: 30 * DAY, text: '1 month ago' },
    { age: 364 * DAY, text: '12 months ago' },
    { age: 365 * DAY, text: '1 year ago' },
    { age: 800 * DAY, text: '2 years ago' },
  ])('says "$text" after $age ms', ({ age, text }) => {
    expect(timeAgo(NOW - age, NOW)).toBe(text);
  });

  it('treats a date in the future as just now', () => {
    expect(timeAgo(NOW + MINUTE, NOW)).toBe('just now');
  });
});

describe('parseAge', () => {
  it.each(['1 month ago', '2 weeks ago', '1 week ago', '2 days ago', '5 hours ago', '3 years ago'])(
    'turns "%s" into a date that reads the same',
    (text) => {
      expect(timeAgo(parseAge(text, NOW), NOW)).toBe(text);
    },
  );

  it('counts back from now', () => {
    expect(parseAge('2 days ago', NOW)).toBe(NOW - 2 * DAY);
  });

  it.each(['yesterday', '2 fortnights ago', ''])('rejects "%s"', (text) => {
    expect(() => parseAge(text, NOW)).toThrow(`Unknown age: "${text}"`);
  });
});
