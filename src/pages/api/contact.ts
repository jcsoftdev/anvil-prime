import type { APIRoute } from 'astro';
import { rateLimitKey, resolveClientIp } from '../../utils/client-ip';

const RECIPIENTS =
  (import.meta.env.CONTACT_RECIPIENTS as string)
    ?.split(',')
    .map((e: string) => e.trim())
    .filter(Boolean) ?? [];

const FIELD_LIMITS = {
  first_name: 100,
  last_name: 100,
  email: 254,
  company: 200,
  job_title: 200,
  country: 100,
  industry: 100,
  interest: 100,
  notes: 5000,
} as const;

type Field = keyof typeof FIELD_LIMITS;
type ContactForm = Record<Field, string>;

const FIELDS = Object.keys(FIELD_LIMITS) as Field[];
const HEADER_FIELDS = ['first_name', 'last_name', 'email'] as const satisfies readonly Field[];
const CONTROL_CHARACTER = /\p{Cc}/u;
const EMAIL_ADDRESS =
  /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/i;

const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const rateLimitWindows = new Map<string, { requests: number; resetsAt: number }>();

function jsonResponse(status: number, body: object, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

function dropExpiredWindows(now: number) {
  for (const [ip, { resetsAt }] of rateLimitWindows) {
    if (resetsAt <= now) rateLimitWindows.delete(ip);
  }
}

function registerRequest(ip: string, now = Date.now()): { retryAfterSeconds: number } | null {
  dropExpiredWindows(now);
  const current = rateLimitWindows.get(ip) ?? { requests: 0, resetsAt: now + RATE_LIMIT_WINDOW_MS };
  if (current.requests >= RATE_LIMIT_MAX_REQUESTS) {
    return { retryAfterSeconds: Math.ceil((current.resetsAt - now) / 1000) };
  }
  rateLimitWindows.set(ip, { ...current, requests: current.requests + 1 });
  return null;
}

async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    const isObject = typeof body === 'object' && body !== null && !Array.isArray(body);
    return isObject ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function parseContactForm(body: Record<string, unknown>): ContactForm | { error: string } {
  const values = FIELDS.map((field) => [field, body[field] ?? ''] as const);

  const invalid = values.find(
    ([field, value]) => typeof value !== 'string' || value.length > FIELD_LIMITS[field]
  );
  if (invalid) return { error: `Invalid field: ${invalid[0]}` };

  const form = Object.fromEntries(
    values.map(([field, value]) => [field, String(value).trim()])
  ) as ContactForm;

  if (HEADER_FIELDS.some((field) => !form[field])) return { error: 'Missing required fields' };

  const unsafe = HEADER_FIELDS.find((field) => CONTROL_CHARACTER.test(form[field]));
  if (unsafe) return { error: `Invalid field: ${unsafe}` };
  if (!EMAIL_ADDRESS.test(form.email)) return { error: 'Invalid field: email' };

  return form;
}

async function getAccessToken(): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: import.meta.env.GOOGLE_CLIENT_ID as string,
      client_secret: import.meta.env.GOOGLE_CLIENT_SECRET as string,
      refresh_token: import.meta.env.GOOGLE_REFRESH_TOKEN as string,
      grant_type: 'refresh_token',
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error('[contact] token error', res.status, err);
    throw new Error('Failed to get access token');
  }
  const json = await res.json();
  return json.access_token as string;
}

function buildRawEmail(
  from: string,
  to: string[],
  replyTo: string,
  subject: string,
  body: string
): string {
  const lines = [
    `From: ${from}`,
    `To: ${to.join(', ')}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    body,
  ];
  return btoa(unescape(encodeURIComponent(lines.join('\r\n'))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return jsonResponse(400, { error: 'Invalid content type' });
  }

  const limited = registerRequest(rateLimitKey(resolveClientIp(request.headers, clientAddress)));
  if (limited) {
    return jsonResponse(
      429,
      { error: 'Too many requests' },
      { 'retry-after': String(limited.retryAfterSeconds) }
    );
  }

  const body = await readJsonObject(request);
  if (!body) return jsonResponse(400, { error: 'Invalid JSON' });

  const form = parseContactForm(body);
  if ('error' in form) return jsonResponse(422, form);

  if (RECIPIENTS.length === 0) {
    return jsonResponse(500, { error: 'No recipients configured' });
  }

  const { first_name, last_name, email, company, job_title, country, industry, interest, notes } =
    form;

  const text = [
    '--- Contact Form Submission ---',
    `Name:       ${first_name} ${last_name}`,
    `Email:      ${email}`,
    `Company:    ${company || '—'}`,
    `Job Title:  ${job_title || '—'}`,
    `Country:    ${country || '—'}`,
    `Industry:   ${industry || '—'}`,
    `Interest:   ${interest || '—'}`,
    '',
    'Notes:',
    notes || '(none)',
  ].join('\n');

  try {
    const accessToken = await getAccessToken();
    const gmailUser = import.meta.env.GMAIL_USER as string;

    const raw = buildRawEmail(
      `"Anvil Prime Contact" <${gmailUser}>`,
      RECIPIENTS,
      email,
      `Contact Form — ${first_name} ${last_name}`,
      text
    );

    const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });

    if (!sendRes.ok) {
      const err = await sendRes.text();
      console.error('[contact] gmail api error', err);
      return jsonResponse(500, { error: 'Failed to send email' });
    }

    return jsonResponse(200, { ok: true });
  } catch (err) {
    console.error('[contact] send failed', err);
    return jsonResponse(500, { error: 'Failed to send email' });
  }
};
