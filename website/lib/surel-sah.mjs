// Whether an e-mail address typed in the booking form or the panel is one
// address that can be mailed as written. Since nodemailer 11 an address it
// used to repair (two dots in a row, a dot at the start, brackets, quotes,
// text after the address) is refused when the e-mail is sent, and that
// failure is silent for the guest. Checking the same shape here asks the
// guest to fix the address while they are still on the form.
// The local part is a dot-atom, the domain host names with at least one dot.
// Letters outside ASCII stay allowed, nodemailer sends those too.
const ATOM = "[\\p{L}\\p{M}\\p{N}!#$%&'*+/=?^_`{|}~-]+";
const LABEL = '[\\p{L}\\p{M}\\p{N}](?:[\\p{L}\\p{M}\\p{N}-]*[\\p{L}\\p{M}\\p{N}])?';
const POLA = new RegExp(`^${ATOM}(?:\\.${ATOM})*@${LABEL}(?:\\.${LABEL})+$`, 'u');

export function surelSah(s) {
  const t = String(s ?? '');
  const at = t.lastIndexOf('@');
  return t.length <= 254 && at > 0 && at <= 64 && POLA.test(t);
}
