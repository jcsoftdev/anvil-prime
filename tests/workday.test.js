import { expect, test } from 'bun:test';
import { formatWorkday, sharedHours, workdaySeenFrom } from '../src/utils/workday';

const WINTER = new Date('2026-12-23T15:00:00Z');
const SUMMER = new Date('2026-07-15T15:00:00Z');
const INDIA = 'Asia/Kolkata';

test.each([
  ['America/New_York', WINTER, '10:30 PM to 6:30 AM'],
  ['America/New_York', SUMMER, '11:30 PM to 7:30 AM'],
  ['America/Chicago', WINTER, '9:30 PM to 5:30 AM'],
  ['America/Los_Angeles', WINTER, '7:30 PM to 3:30 AM'],
])('a workday in India seen from %s', (viewerZone, date, expected) => {
  const own = workdaySeenFrom(viewerZone, viewerZone, date);
  const offshore = workdaySeenFrom(viewerZone, INDIA, date);
  expect(formatWorkday(own)).toBe('9 AM to 5 PM');
  expect(formatWorkday(offshore)).toBe(expected);
  expect(sharedHours(own, offshore)).toBe(0);
});

test('counts the hours two workdays share', () => {
  const eastern = workdaySeenFrom('America/New_York', 'America/New_York', WINTER);
  const pacific = workdaySeenFrom('America/New_York', 'America/Los_Angeles', WINTER);
  expect(sharedHours(eastern, eastern)).toBe(8);
  expect(sharedHours(eastern, pacific)).toBe(5);
});
