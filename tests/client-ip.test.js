import { expect, test } from 'bun:test';
import { rateLimitKey, resolveClientIp } from '../src/utils/client-ip';

const VISITOR = '203.0.113.7';
const FORGED = '198.51.100.1';
const PROXY = '10.0.0.1';
const CLOUDFLARE = '173.245.48.5';

test.each([
  ['no proxy', VISITOR, {}, VISITOR],
  ['no proxy, forged headers', VISITOR, { 'x-forwarded-for': FORGED, 'cf-connecting-ip': FORGED }, VISITOR],
  ['one proxy', PROXY, { 'x-forwarded-for': VISITOR }, VISITOR],
  ['one proxy, forged headers', PROXY, { 'x-forwarded-for': `${FORGED}, ${VISITOR}`, 'cf-connecting-ip': FORGED }, VISITOR],
  ['two private proxies', PROXY, { 'x-forwarded-for': `${VISITOR}, 172.18.0.3` }, VISITOR],
  ['Cloudflare and a proxy', PROXY, { 'x-forwarded-for': CLOUDFLARE, 'cf-connecting-ip': VISITOR }, VISITOR],
  ['Cloudflare and a proxy, forged chain', PROXY, { 'x-forwarded-for': `${FORGED}, ${VISITOR}, ${CLOUDFLARE}`, 'cf-connecting-ip': VISITOR }, VISITOR],
  ['Cloudflare directly', CLOUDFLARE, { 'cf-connecting-ip': VISITOR }, VISITOR],
  ['IPv6 visitor through Cloudflare', PROXY, { 'x-forwarded-for': '2606:4700::1', 'cf-connecting-ip': '2001:db8::7' }, '2001:db8::7'],
  ['IPv4-mapped proxy socket', `::ffff:${PROXY}`, { 'x-forwarded-for': VISITOR }, VISITOR],
  ['malformed header', PROXY, { 'x-forwarded-for': 'garbage' }, PROXY],
])('resolves the visitor with %s', (_setup, socketAddress, headers, expected) => {
  expect(resolveClientIp(new Headers(headers), socketAddress)).toBe(expected);
});

test.each([
  ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2::/64'],
  ['2001:0DB8:1:2::9', '2001:db8:1:2::/64'],
  ['2001:db8::7', '2001:db8:0:0::/64'],
  ['2001:db8:1:3::9', '2001:db8:1:3::/64'],
  ['::1', '0:0:0:0::/64'],
  ['fe80::1%en0', 'fe80:0:0:0::/64'],
  ['203.0.113.7', '203.0.113.7'],
  ['unknown', 'unknown'],
])('limits %s under %s', (ip, expected) => {
  expect(rateLimitKey(ip)).toBe(expected);
});
