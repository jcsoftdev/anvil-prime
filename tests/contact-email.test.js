import { expect, test } from 'bun:test';
import { renderContactEmail } from '../src/utils/contact-email';

const message = {
  first_name: 'Ana',
  last_name: 'Núñez',
  email: 'ana@example.com',
  company: '',
  job_title: '',
  country: '',
  industry: '',
  interest: '',
  notes: 'line one\nline two',
};

test('escapes visitor text in the HTML version', () => {
  const attack = '<img src=x onerror="alert(1)">';
  const everyField = Object.fromEntries(Object.keys(message).map((field) => [field, attack]));
  const { html } = renderContactEmail(everyField);
  expect(html).not.toContain('<img');
  expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
});

test('keeps the reply link on the visitor address', () => {
  const { html } = renderContactEmail({ ...message, email: 'a?bcc=x&b@example.com' });
  expect(html).toContain('href="mailto:a%3Fbcc%3Dx%26b@example.com?subject=');
});

test('shows only the details the visitor filled in', () => {
  const { html, text } = renderContactEmail({ ...message, company: 'Acme' });
  expect(html).toContain('line one<br>line two');
  expect(text).toContain('line one\nline two');
  expect(text).toContain('Company: Acme');
  expect(html).not.toContain('Job title');
  expect(text).not.toContain('Job title');
});
