// Whether a host is this machine (loopback). Traffic to it never leaves the
// server, so two rules that protect passwords on the network are relaxed for
// it: a MySQL 8 server on 127.0.0.1 may hand out its RSA key without TLS
// (lib/db.ts), and a test SMTP server on localhost may skip STARTTLS
// (lib/surel.ts). Any other host keeps the strict rule.
import net from 'node:net';

export function hostLokal(host) {
  const h = String(host ?? '').trim().toLowerCase().replace(/^\[(.*)\]$/, '$1');
  if (h === 'localhost' || h === '::1' || h === '0:0:0:0:0:0:0:1') return true;
  const v4 = h.startsWith('::ffff:') ? h.slice(7) : h;
  return net.isIPv4(v4) && v4.startsWith('127.');
}
