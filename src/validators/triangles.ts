import { base58CheckDecode } from "../utils/encoding";

// Triangles mainnet P2PKH (0x41) overlaps TRON. P2SH uses 0x1c.
export function isValidTriangles(address: string): boolean {
    if (address.length !== 34 || (address[0] !== "T" && address[0] !== "C")) return false;

    const body = base58CheckDecode(address);
    return body !== null && body.length === 21 && (body[0] === 0x41 || body[0] === 0x1c);
}
