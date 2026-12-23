import { expect, test } from 'bun:test';
import { buildRawEmail, encodeHeaderText } from '../src/utils/email';

const decodeWords = (header) =>
  header
    .split('\r\n ')
    .map((word) => Buffer.from(word.match(/^=\?UTF-8\?B\?(.+)\?=$/)[1], 'base64').toString('utf8'))
    .join('');

test('keeps ASCII header text as it is', () => {
  expect(encodeHeaderText('Contact Form')).toBe('Contact Form');
});

test.each(['Contact Form — Ana Núñez', 'ñ'.repeat(200), '👩‍💻'.repeat(30)])(
  'encodes %s in words that fit the 75-character limit',
  (text) => {
    const header = encodeHeaderText(text);
    expect(header.split('\r\n ').every((word) => word.length <= 75)).toBe(true);
    expect(decodeWords(header)).toBe(text);
  }
);

test('writes only ASCII before the body', () => {
  const raw = buildRawEmail({
    from: '"Anvil Prime Contact" <sender@example.com>',
    to: ['team@example.com'],
    replyTo: 'ana@example.com',
    subject: 'Contact Form — Ana Núñez',
    body: 'línea uno',
  });
  const [headers, body] = Buffer.from(raw, 'base64url').toString('utf8').split('\r\n\r\n');
  expect(headers).toMatch(/^[\x00-\x7f]+$/);
  expect(headers).toContain('MIME-Version: 1.0');
  expect(body).toBe('línea uno');
});
