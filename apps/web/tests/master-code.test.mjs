import assert from "node:assert/strict";
import test from "node:test";
import { decode, encode } from "../lib/master-code.mjs";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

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

function codeForBytes(body) {
  return `MO-${base32Encode([...body, crc8(body)])}`;
}

function randomSet(size, max) {
  const chosen = new Set();
  while (chosen.size < size) chosen.add(1 + Math.floor(Math.random() * max));
  return [...chosen];
}

test("round trips [1] and [1, 120]", () => {
  for (const numbers of [[1], [1, 120]]) {
    assert.deepEqual(decode(encode(numbers)), numbers);
  }
});

test("round trips 30 random sets", () => {
  for (let index = 0; index < 30; index += 1) {
    const size = 1 + Math.floor(Math.random() * 30);
    const numbers = randomSet(size, 120);
    assert.deepEqual(decode(encode(numbers)), [...new Set(numbers)].sort((a, b) => a - b));
  }
});

test("order and duplicates do not change the code", () => {
  const a = encode([5, 1, 120, 43]);
  const b = encode([120, 43, 5, 1, 5, 43]);
  assert.equal(a, b);
});

test("30 items out of 120 give a code of at most 32 characters", () => {
  const numbers = Array.from({ length: 30 }, (_, index) => index * 4 + 1).filter((n) => n <= 120);
  assert.equal(numbers.length, 30);
  assert.ok(encode(numbers).length <= 32, encode(numbers));
});

test("changing any one payload character of a code throws", () => {
  const code = encode([1, 7, 42, 120]);
  const payload = code.slice(3);
  for (let index = 0; index < payload.length; index += 1) {
    const current = payload[index];
    const replacement = ALPHABET[(ALPHABET.indexOf(current) + 1) % ALPHABET.length];
    const changed = `MO-${payload.slice(0, index)}${replacement}${payload.slice(index + 1)}`;
    assert.throws(() => decode(changed), undefined, `position ${index} did not throw`);
  }
});

test("a truncated code throws", () => {
  const code = encode([1, 7, 42, 120]);
  for (const cut of [4, 5, code.length - 1]) {
    assert.throws(() => decode(code.slice(0, cut)), /truncated|incomplete|impossible length|checksum/i);
  }
});

test("zero characters or lookalikes appended to a code throw", () => {
  for (const numbers of [[6], [1], [1, 21, 101], [1, 7, 42, 120]]) {
    const code = encode(numbers);
    for (const suffix of ["0", "00", "O", "oo"]) {
      assert.throws(() => decode(`${code}${suffix}`), undefined, `${code}${suffix} decoded`);
    }
  }
});

test("wrong version throws a readable version error", () => {
  const wrong = codeForBytes([2, 1]);
  assert.throws(() => decode(wrong), /version 2 is not supported/i);
});

test("accepts lower case, spaces, extra dashes, and I/L/O lookalikes", () => {
  const code = encode([1, 2, 3, 40]);
  const payload = code.slice(3).toLowerCase().replace(/1/g, "l").replace(/0/g, "o");
  const messy = ` mo--${payload.slice(0, 3)} ${payload.slice(3)}- `;
  assert.deepEqual(decode(messy), [1, 2, 3, 40]);
});

test("rejects empty, out of range and non-integer input", () => {
  assert.throws(() => encode([]), /empty/i);
  assert.throws(() => encode([0]), /range/i);
  assert.throws(() => encode([2048]), /range/i);
  assert.throws(() => encode([1.5]), /range/i);
});

test("rejects a missing prefix and impossible characters", () => {
  assert.throws(() => decode("not-a-code"), /start with MO/i);
  assert.throws(() => decode("MO-U"), /outside|impossible/i);
});

test("uses the MO prefix and rejects the retired RK prefix", () => {
  const code = encode([1, 21, 101]);
  assert.match(code, /^MO-/);
  assert.throws(() => decode(`RK-${code.slice(3)}`), /start with MO/i);
  assert.throws(() => decode(`M0-${code.slice(3)}`), /start with MO/i);
});
