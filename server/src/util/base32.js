// =====================================================================
// base32 编解码（用于谷歌验证器 TOTP）
// =====================================================================
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function decode(input) {
  const str = String(input).replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  const bits = [];
  for (let i = 0; i < str.length; i++) {
    const val = ALPHABET.indexOf(str[i]);
    if (val === -1) continue;
    const b = val.toString(2).padStart(5, '0');
    for (let j = 0; j < 5; j++) bits.push(b[j]);
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  }
  return Buffer.from(bytes);
}

function encode(buffer) {
  let bits = '';
  for (const b of buffer) bits += b.toString(2).padStart(8, '0');
  let out = '';
  for (let i = 0; i + 5 <= bits.length; i += 5) {
    out += ALPHABET[parseInt(bits.slice(i, i + 5), 2)];
  }
  return out;
}

module.exports = { decode, encode };
