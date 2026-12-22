const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const DECODE = new Map([...ALPHABET].map((char, index) => [char, index]));
const VERSION = 1;
const MAX_N = 2047;

function crc8(bytes) {
  let crc = 0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x80 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc ^ 0x55;
}

function base32Encode(bytes) {
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += ALPHABET[(buffer >>> (bits - 5)) & 31];
      bits -= 5;
      buffer &= (1 << bits) - 1;
    }
  }
  if (bits > 0) output += ALPHABET[(buffer << (5 - bits)) & 31];
  return output;
}

function compact(code) {
  return String(code ?? "")
    .toUpperCase()
    .replace(/[\s-]+/g, "");
}

function normalisePayload(payload) {
  return payload.replace(/[IL]/g, "1").replace(/O/g, "0");
}

function base32Decode(text) {
  if (!/^[0-9A-HJKMNP-TV-Z]+$/.test(text)) {
    throw new Error("Master code contains characters outside the Crockford base32 alphabet.");
  }
  if (![0, 2, 4, 5, 7].includes(text.length % 8)) {
    throw new Error("Master code is truncated or has an impossible length.");
  }

  const bytes = [];
  let buffer = 0;
  let bits = 0;
  for (const char of text) {
    const value = DECODE.get(char);
    if (value === undefined) throw new Error("Master code contains characters outside the Crockford base32 alphabet.");
    buffer = (buffer << 5) | value;
    bits += 5;
    while (bits >= 8) {
      bytes.push((buffer >>> (bits - 8)) & 0xff);
      bits -= 8;
      buffer &= (1 << bits) - 1;
    }
  }
  if (bits > 0 && buffer !== 0) {
    throw new Error("Master code is truncated or mistyped; its final base32 bits are not canonical.");
  }
  return bytes;
}

export function encode(numbers) {
  if (!Array.isArray(numbers) || numbers.length === 0) {
    throw new Error("Cannot encode an empty selection of item numbers.");
  }
  const unique = [...new Set(numbers)].sort((a, b) => a - b);
  for (const n of unique) {
    if (!Number.isInteger(n) || n < 1 || n > MAX_N) {
      throw new Error(`Item number ${n} is outside the supported range 1 to ${MAX_N}.`);
    }
  }

  const highest = unique[unique.length - 1];
  const bitset = Array.from({ length: Math.ceil(highest / 8) }, () => 0);
  for (const n of unique) {
    const bit = n - 1;
    bitset[Math.floor(bit / 8)] |= 1 << (bit % 8);
  }
  const body = [VERSION, ...bitset];
  return `MO-${base32Encode([...body, crc8(body)])}`;
}

export function decode(code) {
  const compacted = compact(code);
  if (!compacted.startsWith("MO")) {
    throw new Error("Master code must start with MO-.");
  }
  const payload = normalisePayload(compacted.slice(2));
  if (!payload) throw new Error("Master code is truncated or empty.");

  const bytes = base32Decode(payload);
  if (bytes.length < 3) throw new Error("Master code is truncated or incomplete.");
  if (bytes[0] !== VERSION) {
    throw new Error(`Master code version ${bytes[0]} is not supported; expected version ${VERSION}.`);
  }

  const body = bytes.slice(0, -1);
  const checksum = bytes[bytes.length - 1];
  if (crc8(body) !== checksum) {
    throw new Error("Master code checksum does not match; the code is mistyped or truncated.");
  }

  const bitset = body.slice(1);
  if (bitset[bitset.length - 1] === 0) {
    throw new Error("Master code has non-canonical trailing zero bytes.");
  }
  const numbers = [];
  for (const [byteIndex, byte] of bitset.entries()) {
    for (let bit = 0; bit < 8; bit += 1) {
      if (byte & (1 << bit)) {
        const n = byteIndex * 8 + bit + 1;
        if (n > MAX_N) throw new Error(`Master code contains item number ${n}, outside the supported range.`);
        numbers.push(n);
      }
    }
  }
  if (numbers.length === 0) throw new Error("Master code does not contain any item numbers.");
  return numbers;
}
