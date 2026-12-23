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
const NO_NOTES = 'No message was included.';
const SITE_HOST = new URL(SITE_URL).host;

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

const replyLink = (email: string) =>
  `mailto:${mailtoAddress(email)}?subject=${encodeURIComponent(`Your message to ${SITE_NAME}`)}`;

function filledDetails(message: ContactMessage): [label: string, value: string][] {
  const details: [string, string][] = [
    ['Email', message.email],
    ['Company', message.company],
    ['Job title', message.job_title],
    ['Country', message.country],
    ['Industry', message.industry],
    ['Interested in', message.interest],
  ];
  return details.filter(([, value]) => value);
}

const renderDetailRow = ([label, value]: [string, string]) => `
<tr>
<td width="120" valign="top" style="padding:10px 16px 10px 0;border-top:1px solid #d3dde8;${FONT};font-size:14px;line-height:20px;color:#56677f">${escapeHtml(label)}</td>
<td valign="top" style="padding:10px 0;border-top:1px solid #d3dde8;${FONT};font-size:14px;line-height:20px;color:#12213d;word-break:break-word">${escapeHtml(value)}</td>
</tr>`;

function renderHtml(message: ContactMessage, fullName: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>New message from ${escapeHtml(fullName)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5fa">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1f5fa">
<tr>
<td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;border:1px solid #d3dde8">
<tr>
<td bgcolor="#0b1528" style="padding:18px 28px;${FONT};font-size:17px;line-height:24px;font-weight:600;color:#ffffff">${SITE_NAME}</td>
</tr>
<tr>
<td style="padding:28px 28px 0">
<h1 style="margin:0;${FONT};font-size:24px;line-height:32px;font-weight:600;color:#12213d;word-break:break-word">New message from ${escapeHtml(fullName)}</h1>
<p style="margin:16px 0 0;${FONT};font-size:16px;line-height:26px;color:#3b4c67;word-break:break-word">${escapeMultiline(message.notes || NO_NOTES)}</p>
</td>
</tr>
<tr>
<td style="padding:24px 28px 0">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td bgcolor="#1371bd" style="border-radius:6px"><a href="${escapeHtml(replyLink(message.email))}" style="display:inline-block;padding:12px 20px;${FONT};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">Reply to ${escapeHtml(message.first_name)}</a></td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding:28px 28px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${filledDetails(message).map(renderDetailRow).join('')}
</table>
</td>
</tr>
</table>
<p style="margin:16px 0 0;${FONT};font-size:13px;line-height:20px;color:#56677f">Sent from the contact form on ${SITE_HOST}</p>
</td>
</tr>
</table>
</body>
</html>`;
}

function renderText(message: ContactMessage, fullName: string): string {
  return [
    `New message from ${fullName}`,
    '',
    message.notes || NO_NOTES,
    '',
    ...filledDetails(message).map(([label, value]) => `${label}: ${value}`),
    '',
    `Sent from the contact form on ${SITE_HOST}`,
  ].join('\n');
}

export function renderContactEmail(message: ContactMessage): ContactEmail {
  const fullName = `${message.first_name} ${message.last_name}`;
  return {
    subject: `Contact Form — ${fullName}`,
    text: renderText(message, fullName),
    html: renderHtml(message, fullName),
  };
}
