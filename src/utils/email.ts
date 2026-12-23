import { Buffer } from 'node:buffer';

export interface Email {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  body: string;
}

const ENCODED_WORD_MAX_BYTES = 45;
const ASCII_ONLY = /^[\x20-\x7e]*$/;

const byteLength = (text: string) => Buffer.byteLength(text, 'utf8');

function splitByBytes(text: string, maxBytes: number): string[] {
  const chunks: string[] = [];
  let current = '';
  for (const character of text) {
    if (byteLength(current + character) > maxBytes) {
      chunks.push(current);
      current = '';
    }
    current += character;
  }
  return [...chunks, current];
}

export function encodeHeaderText(text: string): string {
  if (ASCII_ONLY.test(text)) return text;
  return splitByBytes(text, ENCODED_WORD_MAX_BYTES)
    .map((chunk) => `=?UTF-8?B?${Buffer.from(chunk, 'utf8').toString('base64')}?=`)
    .join('\r\n ');
}

export function buildRawEmail({ from, to, replyTo, subject, body }: Email): string {
  const message = [
    `From: ${from}`,
    `To: ${to.join(', ')}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${encodeHeaderText(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    body,
  ].join('\r\n');
  return Buffer.from(message, 'utf8').toString('base64url');
}
