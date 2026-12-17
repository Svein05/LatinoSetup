/** Reject local destinations before optional browser requests or image loads. */
export function isPublicHttpUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return false;
    const host = url.hostname.toLowerCase().replace(/\.$/, '').replace(/^\[|\]$/g, '');
    if (!host || (!host.includes('.') && !host.includes(':'))
      || /(?:^|\.)(?:localhost|local|internal|home|lan)$/.test(host)) return false;
    // URL normalizes alternate IPv4 encodings, including integer and hex forms.
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      const [a, b] = host.split('.').map(Number);
      return !(a === 0 || a === 10 || a === 127 || a >= 224
        || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
        || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)
        || (a === 198 && (b === 18 || b === 19)));
    }
    // Embedded IPv4 and non-global IPv6 addresses must not reach local services.
    if (host.includes(':')) return /^[23][0-9a-f]{3}:/.test(host) && !host.startsWith('2001:db8:');
    return true;
  } catch { return false; }
}
