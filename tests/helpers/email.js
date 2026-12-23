export function readEmail(raw) {
  const message = Buffer.from(raw, 'base64url').toString('utf8');
  const [headers] = message.split('\r\n\r\n');
  const boundary = headers.match(/boundary="(.+)"/)[1];
  const parts = message
    .split(`--${boundary}`)
    .slice(1, -1)
    .map((part) => {
      const [partHeaders, content] = part.trim().split('\r\n\r\n');
      const type = partHeaders.match(/Content-Type: ([\w/]+)/)[1];
      return [type, Buffer.from(content, 'base64').toString('utf8')];
    });
  return { message, headers, types: parts.map(([type]) => type), ...Object.fromEntries(parts) };
}
