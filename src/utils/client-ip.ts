import { BlockList, isIP } from 'node:net';

const PRIVATE_SUBNETS = [
  '10.0.0.0/8',
  '172.16.0.0/12',
  '192.168.0.0/16',
  '100.64.0.0/10',
  '127.0.0.0/8',
  '169.254.0.0/16',
  '::1/128',
  'fc00::/7',
  'fe80::/10',
];

const CLOUDFLARE_SUBNETS = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

const IPV6_GROUPS = 8;
const IPV6_NETWORK_GROUPS = 4;
const IPV4_MAPPED_PREFIX = /^::ffff:(?=\d+\.)/i;

const ipFamily = (ip: string) => (isIP(ip) === 6 ? 'ipv6' : 'ipv4');

function subnetMatcher(subnets: string[]) {
  const list = new BlockList();
  for (const subnet of subnets) {
    const [network, prefix] = subnet.split('/');
    list.addSubnet(network, Number(prefix), ipFamily(network));
  }
  return (ip: string) => list.check(ip, ipFamily(ip));
}

const isPrivate = subnetMatcher(PRIVATE_SUBNETS);
const isCloudflare = subnetMatcher(CLOUDFLARE_SUBNETS);

function parseIps(header: string | null): string[] {
  return (header ?? '')
    .split(',')
    .map((ip) => ip.trim().replace(IPV4_MAPPED_PREFIX, ''))
    .filter((ip) => isIP(ip) !== 0);
}

function nearestPublicIp(headers: Headers, socketIp: string): string {
  if (!isPrivate(socketIp)) return socketIp;
  const forwarded = parseIps(headers.get('x-forwarded-for'));
  return forwarded.reverse().find((ip) => !isPrivate(ip)) ?? socketIp;
}

export function resolveClientIp(headers: Headers, socketAddress: string): string {
  const [socketIp] = parseIps(socketAddress);
  if (!socketIp) return socketAddress;

  const nearestIp = nearestPublicIp(headers, socketIp);
  if (!isCloudflare(nearestIp)) return nearestIp;

  const [visitorIp] = parseIps(headers.get('cf-connecting-ip'));
  return visitorIp ?? nearestIp;
}

function ipv6Network(ip: string): string {
  const [address] = ip.split('%');
  const canonical = new URL(`http://[${address}]`).hostname.slice(1, -1);
  const [head, tail] = canonical.split('::').map((side) => side.split(':').filter(Boolean));
  const zeros = tail ? IPV6_GROUPS - head.length - tail.length : 0;
  const groups = [...head, ...Array<string>(zeros).fill('0'), ...(tail ?? [])];
  return `${groups.slice(0, IPV6_NETWORK_GROUPS).join(':')}::/64`;
}

export function rateLimitKey(ip: string): string {
  return isIP(ip) === 6 ? ipv6Network(ip) : ip;
}
