import { isAddress, isWalletValid, WalletType } from '../src';
import { isValidNano, testNano } from '../src/validators/nano';

describe('Nano', () => {
    const options = { chains: [WalletType.NANO] };
    // The genesis account, the all-zero (burn) account, and the account whose key is the bytes 0x00..0x1f.
    const genesis = 'nano_3t6k35gi95xu6tergt6p69ck76ogmitsa8mnijtpxm9fkcm736xtoncuohr3';
    const burn = 'nano_1111111111111111111111111111111111111111111111111111hifc8npp';
    const sequential = 'nano_11131a3ia3a81w61k4id3i8iw5ri46b3871o4rdji8at5eg3t9izij86w3hz';
    const maxKey = 'nano_3zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzc3yoon41';

    it('accepts nano_ and legacy xrb_ accounts by default and when listed in chains', () => {
        for (const address of [genesis, burn, sequential, maxKey, 'xrb_' + genesis.slice(5)]) {
            expect(isWalletValid(address)).toEqual({ valid: true, type: WalletType.NANO });
            expect(isAddress(address)).toBe(true);
            expect(isWalletValid(address, options)).toEqual({ valid: true, type: WalletType.NANO });
            expect(isAddress(address, options)).toBe(true);
        }
    });

    it('respects explicit chains filters', () => {
        expect(isAddress(genesis, { chains: [WalletType.BITCOIN, WalletType.XRP] })).toBe(false);
        expect(isWalletValid(genesis, { chains: [WalletType.BITCOIN] }).valid).toBe(false);
        expect(isWalletValid(genesis, { chains: [WalletType.BITCOIN, WalletType.NANO] }).type).toBe(WalletType.NANO);
    });

    it('trims surrounding whitespace like the other chains', () => {
        expect(isAddress(`  ${genesis}\n`)).toBe(true);
        expect(isAddress(`  ${genesis}\n`, options)).toBe(true);
    });

    it('rejects a checksum that does not match the public key', () => {
        // One key character changed, checksum kept.
        expect(testNano().test('nano_11131a3ia3a81w63k4id3i8iw5ri46b3871o4rdji8at5eg3t9izij86w3hz')).toBe(true);
        expect(isValidNano('nano_11131a3ia3a81w63k4id3i8iw5ri46b3871o4rdji8at5eg3t9izij86w3hz')).toBe(false);
        // Checksum of the burn account on the genesis key.
        expect(isAddress(genesis.slice(0, -8) + burn.slice(-8), options)).toBe(false);
        // Last checksum character changed.
        expect(isAddress(genesis.slice(0, -1) + '1', options)).toBe(false);
    });

    it('rejects set padding bits, other prefixes, case changes, bad characters and wrong lengths', () => {
        for (const address of [
            'nano_5' + sequential.slice(6),
            'nano_9' + sequential.slice(6),
            'xno_' + genesis.slice(5),
            'nano-' + genesis.slice(5),
            genesis.slice(5),
            genesis.toUpperCase(),
            'NANO_' + genesis.slice(5),
            genesis.slice(0, 10) + '0' + genesis.slice(11),
            genesis.slice(0, 10) + 'l' + genesis.slice(11),
            genesis.slice(0, 10) + 'v' + genesis.slice(11),
            genesis.slice(0, 10) + '2' + genesis.slice(11),
            genesis.slice(0, -1),
            genesis + '1',
            'nano_',
        ]) {
            expect(isAddress(address, options)).toBe(false);
            expect(isWalletValid(address).type).not.toBe(WalletType.NANO);
        }
    });

    it('does not accept other chains\' addresses as Nano', () => {
        for (const address of [
            '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
            '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
            'rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh',
        ]) {
            expect(isAddress(address, options)).toBe(false);
            expect(isWalletValid(address).type).not.toBe(WalletType.NANO);
        }
    });
});
