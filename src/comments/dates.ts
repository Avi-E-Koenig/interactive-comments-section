const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Largest first, so the first unit that fits is the one to show */
const UNITS = [
  { name: 'year', length: 365 * DAY },
  { name: 'month', length: 30 * DAY },
  { name: 'week', length: 7 * DAY },
  { name: 'day', length: DAY },
  { name: 'hour', length: HOUR },
  { name: 'minute', length: MINUTE },
] as const;

const relativeTime = new Intl.RelativeTimeFormat('en');

/** "2 weeks ago", for two times in milliseconds */
export function timeAgo(createdAt: number, now: number): string {
  const age = now - createdAt;
  const unit = UNITS.find(({ length }) => age >= length);
  if (!unit) return 'just now';
  return relativeTime.format(-Math.floor(age / unit.length), unit.name);
}

/** The other way round: data.json has ages such as "2 weeks ago" instead of dates */
export function parseAge(text: string, now: number): number {
  const [, amount, name] = /^(\d+) ([a-z]+?)s? ago$/.exec(text) ?? [];
  const unit = UNITS.find((candidate) => candidate.name === name);
  if (!unit) throw new Error(`Unknown age: "${text}"`);
  return now - Number(amount) * unit.length;
}
