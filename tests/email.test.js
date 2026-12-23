import { expect, test } from 'bun:test';
import { buildRawEmail, encodeHeaderText } from '../src/utils/email';
import { readEmail } from './helpers/email';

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

test('sends plain text and HTML in an ASCII message with short lines', () => {
  const html = `<p>${'línea '.repeat(400)}</p>`;
  const email = readEmail(
    buildRawEmail({
      from: '"Anvil Prime Contact" <sender@example.com>',
      to: ['team@example.com'],
      replyTo: 'ana@example.com',
      subject: 'Contact Form — Ana Núñez',
      text: 'línea uno',
      html,
    })
  );
  expect(email.message).toMatch(/^[\x00-\x7f]+$/);
  expect(email.message.split('\r\n').every((line) => line.length <= 76)).toBe(true);
  expect(email.headers).toContain('MIME-Version: 1.0');
  expect(email.types).toEqual(['text/plain', 'text/html']);
  expect(email['text/plain']).toBe('línea uno');
  expect(email['text/html']).toBe(html);
});
