/**
 * EIP-55 checksum without viem.
 * The wallet checker loads viem only after someone uses the field. Address
 * shape and checksum stay in this small module so the first page does not.
 */

const RC = [
  0x0000000000000001n,
  0x0000000000008082n,
  0x800000000000808an,
  0x8000000080008000n,
  0x000000000000808bn,
  0x0000000080000001n,
  0x8000000080008081n,
  0x8000000000008009n,
  0x000000000000008an,
  0x0000000000000088n,
  0x0000000080008009n,
  0x000000008000000an,
  0x000000008000808bn,
  0x800000000000008bn,
  0x8000000000008089n,
  0x8000000000008003n,
  0x8000000000008002n,
  0x8000000000000080n,
  0x000000000000800an,
  0x800000008000000an,
  0x8000000080008081n,
  0x8000000000008080n,
  0x0000000080000001n,
  0x8000000080008008n,
] as const;

/** Rotation offsets r[x][y] from FIPS 202. */
const ROT = [
  [0, 36, 3, 41, 18],
  [1, 44, 10, 45, 2],
  [62, 6, 43, 15, 61],
  [28, 55, 25, 21, 56],
  [27, 20, 39, 8, 14],
] as const;

const MASK = 0xffffffffffffffffn;

function rotl(x: bigint, bits: number): bigint {
  const n = BigInt(bits);
  if (n === 0n) return x;
  return ((x << n) | (x >> (64n - n))) & MASK;
}

function keccakF(state: Uint8Array): void {
  const view = new DataView(state.buffer, state.byteOffset, state.byteLength);
  const lanes = new BigUint64Array(25);
  for (let i = 0; i < 25; i += 1) lanes[i] = view.getBigUint64(i * 8, true);

  for (let round = 0; round < 24; round += 1) {
    const c = new BigUint64Array(5);
    for (let x = 0; x < 5; x += 1) {
      c[x] = lanes[x] ^ lanes[x + 5] ^ lanes[x + 10] ^ lanes[x + 15] ^ lanes[x + 20];
    }
    const d = new BigUint64Array(5);
    for (let x = 0; x < 5; x += 1) {
      d[x] = c[(x + 4) % 5] ^ rotl(c[(x + 1) % 5], 1);
    }
    for (let i = 0; i < 25; i += 1) lanes[i] ^= d[i % 5];

    const b = new BigUint64Array(25);
    for (let x = 0; x < 5; x += 1) {
      for (let y = 0; y < 5; y += 1) {
        const nextX = y;
        const nextY = (2 * x + 3 * y) % 5;
        b[nextX + 5 * nextY] = rotl(lanes[x + 5 * y], ROT[x][y]);
      }
    }

    for (let y = 0; y < 5; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        const i = x + 5 * y;
        lanes[i] = b[i] ^ (~b[((x + 1) % 5) + 5 * y] & b[((x + 2) % 5) + 5 * y]);
      }
    }
    lanes[0] ^= RC[round];
  }

  for (let i = 0; i < 25; i += 1) view.setBigUint64(i * 8, lanes[i], true);
}

/** Keccak-256 (the Ethereum hash, not NIST SHA3-256). */
export function keccak256(data: Uint8Array): Uint8Array {
  const rate = 136;
  const state = new Uint8Array(200);
  let offset = 0;
  while (offset + rate <= data.length) {
    for (let i = 0; i < rate; i += 1) state[i] ^= data[offset + i];
    keccakF(state);
    offset += rate;
  }
  const rest = data.length - offset;
  for (let i = 0; i < rest; i += 1) state[i] ^= data[offset + i];
  state[rest] ^= 0x01;
  state[rate - 1] ^= 0x80;
  keccakF(state);
  return state.slice(0, 32);
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

const ADDRESS_BODY = /^[0-9a-fA-F]{40}$/;

/** Checksum an address. Accepts any 0x + 40 hex string, any case. */
export function toChecksumAddress(address: string): `0x${string}` {
  const body = address.trim().replace(/^0x/i, "");
  if (!ADDRESS_BODY.test(body)) {
    throw new Error("Invalid address");
  }
  const lower = body.toLowerCase();
  const hash = bytesToHex(keccak256(new TextEncoder().encode(lower)));
  let out = "0x";
  for (let i = 0; i < 40; i += 1) {
    out += parseInt(hash[i], 16) >= 8 ? lower[i].toUpperCase() : lower[i];
  }
  return out as `0x${string}`;
}
