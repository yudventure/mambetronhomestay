// node --test lib/*.test.mjs  (npm run uji)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import { surelSah } from './surel-sah.mjs';
import { hostLokal } from './lokal.mjs';

const BENAR = [
  'tamu@example.com', 'tamu.nama+bali@mail.co.id', "o'neil@example.org", 'a_b-c@sub.example-x.com',
  'x@b.co', 'Tamu@Example.COM', 'tamu@exämple.com', 'ünï@example.de', '1234@163.com',
];
const SALAH = [
  '', 'tamu', 'tamu@', '@example.com', 'tamu@example', 'a@b..com', '.a@example.com', 'a.@example.com', 'a..b@example.com',
  'a@.example.com', 'a@example.com.', 'a@-example.com', 'a@example-.com', 'a@[1.2.3.4]', 'a@b.c]', 'a@example.com>',
  'a<b@example.com', 'a@example.com,', 'a,b@example.com', 'a@example.com;', 'a"b@example.com', '"a b"@example.com',
  'a(b)@example.com', 'a@example.com)', 'a\\b@example.com', 'a@b@example.com', 'a:b@example.com', 'a@b:c.com',
  'a b@example.com', 'a@exa mple.com', 'a@b_c.com', 'Tamu <tamu@example.com>', `${'a'.repeat(65)}@example.com`,
];

test('addresses the booking form accepts', () => {
  for (const a of BENAR) assert.equal(surelSah(a), true, a);
});

test('addresses the booking form refuses', () => {
  for (const a of SALAH) assert.equal(surelSah(a), false, a);
});

// Every address the form accepts must go out through nodemailer as the same
// single mailbox, otherwise the confirmation e-mail would fail silently.
test('nodemailer sends every accepted address to that one mailbox', async () => {
  const t = nodemailer.createTransport({ jsonTransport: true });
  for (const a of BENAR) {
    const r = await t.sendMail({ from: 'Mambetron Homestay <halo@mambetronhomestay.com>', to: a, subject: 'uji', text: 'uji' });
    assert.equal(r.envelope.to.length, 1, a);
    const [lokal, domain] = r.envelope.to[0].split('@');
    assert.equal(lokal, a.split('@')[0], a);
    assert.equal(domain.toLowerCase(), new URL(`http://${a.split('@')[1]}`).hostname, a);
  }
});

test('only loopback hosts count as this machine', () => {
  for (const h of ['localhost', 'LOCALHOST', '127.0.0.1', '127.1.2.3', '::1', '[::1]', '::ffff:127.0.0.1', ' 127.0.0.1 ']) assert.equal(hostLokal(h), true, h);
  for (const h of ['', 'smtp.hostinger.com', 'srv1234.hstgr.io', '10.0.0.5', '128.0.0.1', '127.0.0.1.nip.io', '127.example.com', 'localhost.evil.com', '::2', '0.0.0.0', undefined]) {
    assert.equal(hostLokal(h), false, String(h));
  }
});
