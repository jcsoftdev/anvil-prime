import { Buffer } from 'node:buffer';

export interface Email {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}

const ENCODED_WORD_MAX_BYTES = 45;
const BASE64_LINE = /.{1,76}/g;
const PART_BOUNDARY = 'anvil-prime-alternative';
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

function encodePart(contentType: string, content: string): string {
  const base64 = Buffer.from(content, 'utf8').toString('base64');
  return [
    `--${PART_BOUNDARY}`,
    `Content-Type: ${contentType}; charset=utf-8`,
    'Content-Transfer-Encoding: base64',
    '',
    ...(base64.match(BASE64_LINE) ?? []),
  ].join('\r\n');
}

export function buildRawEmail({ from, to, replyTo, subject, text, html }: Email): string {
  const message = [
    `From: ${from}`,
    `To: ${to.join(', ')}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${encodeHeaderText(subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${PART_BOUNDARY}"`,
    '',
    encodePart('text/plain', text),
    encodePart('text/html', html),
    `--${PART_BOUNDARY}--`,
  ].join('\r\n');
  return Buffer.from(message, 'utf8').toString('base64url');
}
