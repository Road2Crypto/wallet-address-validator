import { base58CheckDecode } from "../utils/encoding";
import { Bech32Encoding, decodeBech32, isValidSegwitAddress } from "../utils/bech32";

const BASE58_ADDRESS = /^(M|4|5)[a-km-zA-HJ-NP-Z0-9]{25,34}$/; // P2PKH (M), P2SH (4, occasionally 5)
const SEGWIT_ADDRESS = /^(maza1[0-9a-z]{39,59}|MAZA1[0-9A-Z]{39,59})$/; // Bech32 starts with maza1, or MAZA1 when fully uppercase

// MazaCoin address regex
export const testMazacoin = (): RegExp => new RegExp(`${BASE58_ADDRESS.source}|${SEGWIT_ADDRESS.source}`);

// Validates MazaCoin bech32 checksums and Base58Check version and checksum for P2PKH and P2SH addresses.
export function isValidMazacoin(address: string): boolean {
    if (SEGWIT_ADDRESS.test(address)) {
        // MazaCoin Core only implements BIP 173 bech32 and rejects bech32m addresses.
        return decodeBech32(address)?.encoding === Bech32Encoding.BECH32 && isValidSegwitAddress(address, "maza");
    }
    if (!BASE58_ADDRESS.test(address)) return false;

    const body = base58CheckDecode(address);
    return body !== null && body.length === 21 && (body[0] === 0x32 || body[0] === 0x09);
}
