import { SITE_NAME, SITE_URL } from './constants';

export interface ContactMessage {
  first_name: string;
  last_name: string;
  email: string;
  company: string;
  job_title: string;
  country: string;
  industry: string;
  interest: string;
  notes: string;
}

interface ContactEmail {
  subject: string;
  text: string;
  html: string;
}

const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const LINK = 'color:#0f66ad;text-decoration:underline';
const NO_NOTES = 'No message was included.';
const PREVIEW_LENGTH = 140;
const PREVIEW_PADDING = '&#847;&zwnj;&nbsp;'.repeat(80);
const SITE_HOST = new URL(SITE_URL).host;
const LOGO_URL = `${SITE_URL}/email-logo.png`;

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);

const escapeMultiline = (text: string) => escapeHtml(text).replace(/\r\n|\r|\n/g, '<br>');

const mailtoAddress = (email: string) => encodeURIComponent(email).replace('%40', '@');

function replyLink({ email, first_name }: ContactMessage): string {
  const subject = encodeURIComponent(`Your message to ${SITE_NAME}`);
  const body = encodeURIComponent(
    `Hi ${first_name},\r\n\r\nThank you for contacting ${SITE_NAME}.\r\n\r\n`
  );
  return `mailto:${mailtoAddress(email)}?subject=${subject}&body=${body}`;
}

const toSingleLine = (text: string) => text.replace(/\s+/g, ' ').trim();

const previewText = (notes: string) =>
  [...toSingleLine(notes || NO_NOTES)].slice(0, PREVIEW_LENGTH).join('');

const describeRole = ({ job_title, company }: ContactMessage) =>
  [job_title, company].filter(Boolean).join(' at ');

function filledDetails(message: ContactMessage): [label: string, value: string][] {
  const details: [string, string][] = [
    ['Country', message.country],
    ['Industry', message.industry],
    ['Interested in', message.interest],
  ];
  return details.filter(([, value]) => value);
}

const renderDetailRow = (label: string, valueHtml: string) => `
<tr>
<td width="112" valign="top" style="padding:11px 16px 11px 0;border-top:1px solid #d3dde8;${FONT};font-size:14px;line-height:20px;color:#56677f">${label}</td>
<td valign="top" style="padding:11px 0;border-top:1px solid #d3dde8;${FONT};font-size:14px;line-height:20px;color:#12213d;word-break:break-word">${valueHtml}</td>
</tr>`;

function renderDetails(message: ContactMessage): string {
  const email = `<a href="mailto:${escapeHtml(mailtoAddress(message.email))}" style="${LINK}">${escapeHtml(message.email)}</a>`;
  return [
    renderDetailRow('Email', email),
    ...filledDetails(message).map(([label, value]) => renderDetailRow(label, escapeHtml(value))),
  ].join('');
}

function renderRole(message: ContactMessage): string {
  const role = describeRole(message);
  return role
    ? `
<p style="margin:4px 0 0;${FONT};font-size:16px;line-height:24px;color:#56677f;word-break:break-word">${escapeHtml(role)}</p>`
    : '';
}

function renderHtml(message: ContactMessage, fullName: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>New message from ${escapeHtml(fullName)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5fa">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#f1f5fa">${escapeHtml(previewText(message.notes))}${PREVIEW_PADDING}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1f5fa">
<tr>
<td align="center" style="padding:24px 12px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;border-radius:10px;overflow:hidden">
<tr>
<td bgcolor="#0b1528" style="padding:16px 28px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td style="padding-right:12px"><img src="${LOGO_URL}" width="49" height="32" alt="" style="display:block;border:0"></td>
<td style="${FONT};font-size:17px;line-height:24px;font-weight:600;color:#ffffff">${SITE_NAME}</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding:32px 28px 0">
<h1 style="margin:0;${FONT};font-size:24px;line-height:32px;font-weight:600;color:#12213d;word-break:break-word">New message from ${escapeHtml(fullName)}</h1>${renderRole(message)}
</td>
</tr>
<tr>
<td style="padding:20px 28px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr>
<td bgcolor="#f1f5fa" style="padding:20px;border-radius:8px;${FONT};font-size:16px;line-height:26px;color:#12213d;word-break:break-word">${escapeMultiline(message.notes || NO_NOTES)}</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding:24px 28px 0">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td bgcolor="#1371bd" style="border-radius:6px"><a href="${escapeHtml(replyLink(message))}" style="display:inline-block;padding:13px 24px;${FONT};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">Reply to ${escapeHtml(message.first_name)}</a></td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding:32px 28px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${renderDetails(message)}
</table>
</td>
</tr>
</table>
<p style="margin:20px 0 0;${FONT};font-size:13px;line-height:20px;color:#56677f">Sent from the contact form on <a href="${SITE_URL}/contact" style="${LINK}">${SITE_HOST}</a>.<br>If you reply to this email, your answer goes to ${escapeHtml(message.first_name)}.</p>
</td>
</tr>
</table>
</body>
</html>`;
}

function renderText(message: ContactMessage, fullName: string): string {
  const role = describeRole(message);
  return [
    `New message from ${fullName}`,
    ...(role ? [role] : []),
    '',
    message.notes || NO_NOTES,
    '',
    `Email: ${message.email}`,
    ...filledDetails(message).map(([label, value]) => `${label}: ${value}`),
    '',
    `Sent from the contact form on ${SITE_HOST}. If you reply to this email, your answer goes to ${message.first_name}.`,
  ].join('\n');
}

export function renderContactEmail(message: ContactMessage): ContactEmail {
  const fullName = `${message.first_name} ${message.last_name}`;
  return {
    subject: `New inquiry: ${[fullName, toSingleLine(message.company)].filter(Boolean).join(', ')}`,
    text: renderText(message, fullName),
    html: renderHtml(message, fullName),
  };
}
