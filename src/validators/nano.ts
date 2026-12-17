// nano.ts

import { blake2b } from "@noble/hashes/blake2.js";

// Nano's base32 alphabet (no 0, 2, l or v).
const NANO_ALPHABET = "13456789abcdefghijkmnopqrstuwxyz";
const NANO_PREFIXES = ["nano_", "xrb_"];
const KEY_CHARS = 52; // 4 zero padding bits + 256 bit public key
const CHECKSUM_CHARS = 8; // 40 bit checksum

// Nano address regex: nano_ (or the legacy xrb_) prefix, then 60 base32 characters.
// The first key character carries 4 padding bits, so it can only be 1 or 3.
export const testNano = (): RegExp => /^(nano|xrb)_[13][13456789abcdefghijkmnopqrstuwxyz]{59}$/;

// Decodes a run of base32 characters into bytes, most significant bit first.
function decodeBase32(chars: string, byteLength: number, skipBits: number): Uint8Array | null {
    const out = new Uint8Array(byteLength);
    let bitIndex = -skipBits;
    for (let i = 0; i < chars.length; i++) {
        const value = NANO_ALPHABET.indexOf(chars.charAt(i));
        if (value < 0) return null;
        for (let bit = 4; bit >= 0; bit--, bitIndex++) {
            if (((value >> bit) & 1) === 0) continue;
            if (bitIndex < 0) return null; // a padding bit is set
            out[bitIndex >> 3]! |= 0x80 >> (bitIndex & 7);
        }
    }
    return out;
}

// Validates a Nano account address: prefix, alphabet, and the BLAKE2b-40 checksum of the public key.
export function isValidNano(address: string): boolean {
    if (!testNano().test(address)) return false;

    const prefix = NANO_PREFIXES.find(p => address.startsWith(p))!;
    const body = address.slice(prefix.length);

    const publicKey = decodeBase32(body.slice(0, KEY_CHARS), 32, 4);
    const checksum = decodeBase32(body.slice(KEY_CHARS, KEY_CHARS + CHECKSUM_CHARS), 5, 0);
    if (!publicKey || !checksum) return false;

    // The address carries the 5 byte BLAKE2b digest of the public key in reverse byte order.
    const hash = blake2b(publicKey, { dkLen: 5 });
    for (let i = 0; i < 5; i++) {
        if (checksum[i] !== hash[4 - i]) return false;
    }
    return true;
}
