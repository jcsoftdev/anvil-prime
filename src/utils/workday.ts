const HOURS_PER_DAY = 24;
const WORKDAY_START = 9;
const WORKDAY_LENGTH = 8;

export const US_TIME_ZONES = [
  { id: 'America/New_York', label: 'Eastern' },
  { id: 'America/Chicago', label: 'Central' },
  { id: 'America/Denver', label: 'Mountain' },
  { id: 'America/Los_Angeles', label: 'Pacific' },
] as const;

export const OFFSHORE_TIME_ZONE = 'Asia/Kolkata';

export interface HourSpan {
  start: number;
  end: number;
}

export function hourInZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const read = (type: 'hour' | 'minute') =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return read('hour') + read('minute') / 60;
}

export function workdaySeenFrom(viewerZone: string, teamZone: string, date: Date): HourSpan[] {
  const offset = hourInZone(date, viewerZone) - hourInZone(date, teamZone);
  const start = (WORKDAY_START + offset + 2 * HOURS_PER_DAY) % HOURS_PER_DAY;
  const end = start + WORKDAY_LENGTH;
  if (end <= HOURS_PER_DAY) return [{ start, end }];
  return [
    { start, end: HOURS_PER_DAY },
    { start: 0, end: end - HOURS_PER_DAY },
  ];
}

export function sharedHours(first: HourSpan[], second: HourSpan[]): number {
  return first
    .flatMap((a) => second.map((b) => Math.min(a.end, b.end) - Math.max(a.start, b.start)))
    .reduce((total, overlap) => total + Math.max(0, overlap), 0);
}

export function formatHour(hour: number): string {
  const wrapped = hour % HOURS_PER_DAY;
  const wholeHour = Math.floor(wrapped);
  const minutes = Math.round((wrapped - wholeHour) * 60);
  const suffix = wholeHour < 12 ? 'AM' : 'PM';
  const clockHour = wholeHour % 12 || 12;
  return minutes
    ? `${clockHour}:${String(minutes).padStart(2, '0')} ${suffix}`
    : `${clockHour} ${suffix}`;
}

export function formatWorkday(spans: HourSpan[]): string {
  return `${formatHour(spans[0].start)} to ${formatHour(spans[spans.length - 1].end)}`;
}
