/* eslint-disable no-bitwise */
const PREVIOUS = [189, 133, 32] as const;

const BASE64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export interface CipherMaterial {
  readonly sboxes: readonly (readonly number[])[];
  readonly keys: readonly (readonly number[])[];
}

export function isValidCipherMaterial(material: CipherMaterial): boolean {
  return (
    material.sboxes.length === 3 &&
    material.sboxes.every(box => box.length === 256) &&
    material.keys.length === 3 &&
    material.keys.every(key => key.length > 0)
  );
}

function encodeBase64UrlNoPad(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (a << 16) | (b << 8) | c;
    out += BASE64_CHARS[(triple >> 18) & 63];
    out += BASE64_CHARS[(triple >> 12) & 63];
    if (i + 1 < bytes.length) {
      out += BASE64_CHARS[(triple >> 6) & 63];
    }
    if (i + 2 < bytes.length) {
      out += BASE64_CHARS[triple & 63];
    }
  }
  return out;
}

function decodeBase64UrlNoPad(value: string): Uint8Array {
  const clean = value.replace(/[=]+$/, '');
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = BASE64_CHARS.indexOf(clean[i]);
    const c1 = BASE64_CHARS.indexOf(clean[i + 1]);
    const c2 = i + 2 < clean.length ? BASE64_CHARS.indexOf(clean[i + 2]) : -1;
    const c3 = i + 3 < clean.length ? BASE64_CHARS.indexOf(clean[i + 3]) : -1;
    bytes.push((c0 << 2) | (c1 >> 4));
    if (c2 !== -1) {
      bytes.push(((c1 & 15) << 4) | (c2 >> 2));
    }
    if (c3 !== -1) {
      bytes.push(((c2 & 3) << 6) | c3);
    }
  }
  return Uint8Array.from(bytes);
}

function utf8ToBytes(value: string): Uint8Array {
  const bytes: number[] = [];
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return Uint8Array.from(bytes);
}

function bytesToUtf8(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++];
    if (b0 < 0x80) {
      out += String.fromCharCode(b0);
    } else if ((b0 & 0xe0) === 0xc0) {
      const b1 = bytes[i++];
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
    } else {
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      out += String.fromCharCode(
        ((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f),
      );
    }
  }
  return out;
}

function substitute(
  data: Uint8Array,
  sbox: readonly number[],
  key: readonly number[],
  previous: number,
): Uint8Array {
  const output = new Uint8Array(data.length);
  let prev = previous;
  for (let i = 0; i < data.length; i += 1) {
    const substituted = sbox[(data[i] & 0xff) ^ key[i % key.length] ^ prev];
    output[i] = substituted & 0xff;
    prev = substituted;
  }
  return output;
}

function substituteInverse(
  data: Uint8Array,
  sbox: readonly number[],
  key: readonly number[],
  previous: number,
): Uint8Array {
  const inverse = new Uint8Array(256);
  for (let i = 0; i < sbox.length; i += 1) {
    inverse[sbox[i]] = i;
  }
  const output = new Uint8Array(data.length);
  let prev = previous;
  for (let i = 0; i < data.length; i += 1) {
    const value = data[i] & 0xff;
    output[i] = (inverse[value] ^ key[i % key.length] ^ prev) & 0xff;
    prev = value;
  }
  return output;
}

/**
 * Pure TypeScript port of ComixCipher.kt (3-round S-box cipher).
 */
export function createComixCipher(material: CipherMaterial) {
  if (!isValidCipherMaterial(material)) {
    throw new Error('Invalid Comix cipher material');
  }

  return {
    sign(path: string, query: string): string {
      const stripped = path.startsWith('/api/v1') ? path.slice(7) : path;
      const input = query.length > 0 ? `${stripped}?${query}` : stripped;
      let data = utf8ToBytes(input);
      for (let round = 0; round < 3; round += 1) {
        data = substitute(
          data,
          material.sboxes[round],
          material.keys[round],
          PREVIOUS[round],
        );
      }
      return encodeBase64UrlNoPad(data);
    },

    decrypt(value: string): string {
      let data = decodeBase64UrlNoPad(value);
      for (let round = 2; round >= 0; round -= 1) {
        data = substituteInverse(
          data,
          material.sboxes[round],
          material.keys[round],
          PREVIOUS[round],
        );
      }
      return bytesToUtf8(data);
    },
  };
}
