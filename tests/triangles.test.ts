import { isAddress, isWalletValid, WalletType } from '../src';

describe('Triangles mainnet', () => {
    const options = { chains: [WalletType.TRIANGLES] };
    // Base58Check of versions 65 and 28 with payload 000102...1213.
    const p2pkh = 'T9yED5xMV5ARV98BexN97aLZ1UUq7eKSxm';
    const p2sh = 'CGTun4vhDQ21E6xykS3MAwGSiowvr8QjBH';

    it('accepts both script types when explicitly enabled', () => {
        for (const address of [p2pkh, p2sh]) {
            expect(isWalletValid(address, options)).toEqual({ valid: true, type: WalletType.TRIANGLES });
            expect(isAddress(address, options)).toBe(true);
        }
    });

    it('preserves default detection and TRON priority', () => {
        expect(isAddress(p2sh)).toBe(false);
        expect(isWalletValid(p2pkh).type).toBe(WalletType.TRON);
        expect(isWalletValid(p2pkh, { chains: [WalletType.TRIANGLES, WalletType.TRON] }).type).toBe(WalletType.TRON);
        expect(isAddress(p2sh, { chains: [WalletType.TRON] })).toBe(false);
    });

    it('identifies a Triangles P2SH address when TRON is also enabled', () => {
        expect(isWalletValid(p2sh, { chains: [WalletType.TRON, WalletType.TRIANGLES] })).toEqual({ valid: true, type: WalletType.TRIANGLES });
    });

    it('rejects addresses with valid checksums but unsupported version bytes', () => {
        // Versions 0x42 and 0x1d keep the T and C prefixes for the same payload used above.
        expect(isAddress('TZJqCCFeCFdJJaGGgNhTbhcLdyjmqUrgFq', options)).toBe(false);
        expect(isAddress('CfoWmBDyvaUt3Y74mrNff4YEMKCsWCLa1e', options)).toBe(false);
    });

    it('rejects checksum errors, invalid characters, wrong length and other formats', () => {
        for (const address of [
            p2pkh.slice(0, -1) + 'n',
            p2sh.slice(0, -1) + 'J',
            p2sh.slice(0, -1) + '0',
            p2pkh.slice(1),
            'D597kHXGdkwkryF9oGhz9Bp1ypTpD1u99Z',
            '41000102030405060708090a0b0c0d0e0f10111213',
        ]) {
            expect(isAddress(address, options)).toBe(false);
        }
    });
});
