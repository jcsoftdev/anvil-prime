import { beforeEach, expect, mock, test } from 'bun:test';
import { readEmail } from './helpers/email';

mock.module('astro:env/server', () => ({
  CONTACT_RECIPIENTS: 'team@example.com',
  GMAIL_USER: 'sender@example.com',
  GOOGLE_CLIENT_ID: 'test-client',
  GOOGLE_CLIENT_SECRET: 'test-secret',
  GOOGLE_REFRESH_TOKEN: 'test-refresh',
}));

const { POST } = await import('../src/pages/api/contact');

const validForm = { first_name: 'Ana', last_name: 'Núñez', email: 'ana@example.com' };

let sentEmails = [];
let nextVisitor = 1;

globalThis.fetch = async (url, init) => {
  if (url.includes('oauth2')) return Response.json({ access_token: 'test-token' });
  const { raw } = JSON.parse(init.body);
  sentEmails.push(readEmail(raw));
  return Response.json({ id: 'sent' });
};

const newVisitor = () => `203.0.113.${nextVisitor++}`;

const submitRaw = (body, forwardedFor = newVisitor()) =>
  POST({
    request: new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': forwardedFor },
      body,
    }),
    clientAddress: '10.0.0.1',
  });

const submit = (form, forwardedFor) => submitRaw(JSON.stringify(form), forwardedFor);

beforeEach(() => {
  sentEmails = [];
});

test('sends a valid submission with multi-line notes', async () => {
  const res = await submit({ ...validForm, notes: 'line one\nline two' });
  expect(res.status).toBe(200);
  expect(sentEmails).toHaveLength(1);
  expect(sentEmails[0].headers).toContain('Reply-To: ana@example.com\r\n');
  expect(sentEmails[0]['text/html']).toContain('Ana Núñez');
  expect(sentEmails[0]['text/plain']).toContain('line one\nline two');
});

test.each([
  ['first_name', 'Ana\r\nBcc: victim@example.com'],
  ['last_name', 'Núñez\nBcc: victim@example.com'],
  ['email', 'ana@example.com\r\nBcc: victim@example.com'],
  ['email', 'ana@example.com, victim@example.com'],
  ['email', 'not-an-email'],
  ['first_name', ['Ana\r\nBcc: victim@example.com']],
  ['first_name', '   '],
  ['first_name', 'a'.repeat(101)],
  ['notes', 'a'.repeat(5001)],
])('rejects an invalid %s without sending: %p', async (field, value) => {
  const res = await submit({ ...validForm, [field]: value });
  expect(res.status).toBe(422);
  expect(sentEmails).toHaveLength(0);
});

test.each(['{not json', 'null', '[]'])('answers 400 to the malformed body %p', async (body) => {
  const res = await submitRaw(body);
  expect(res.status).toBe(400);
  expect(sentEmails).toHaveLength(0);
});

test('limits one visitor without affecting another', async () => {
  const visitor = newVisitor();
  for (let i = 0; i < 5; i++) expect((await submit(validForm, visitor)).status).toBe(200);

  const limited = await submit(validForm, visitor);
  expect(limited.status).toBe(429);
  expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0);
  expect(sentEmails).toHaveLength(5);
  expect((await submit(validForm)).status).toBe(200);
});

test('a forged x-forwarded-for prefix does not evade the limit', async () => {
  const visitor = newVisitor();
  for (let i = 0; i < 5; i++) await submit(validForm, `198.51.100.${i}, ${visitor}`);
  expect((await submit(validForm, `198.51.100.99, ${visitor}`)).status).toBe(429);
});
