import { isWalletValid } from '../src';
import { WalletType } from '../src/types/wallet';
import { testLitecoin } from '../src/validators/litecoin';
import { testDogecoin } from '../src/validators/dogecoin';
import { testMazacoin } from '../src/validators/mazacoin';
import { testSui } from '../src/validators/sui';
import { testAptos } from '../src/validators/aptos';
import { testTon } from '../src/validators/ton';

describe('New Chains Validation', () => {
    describe('Litecoin', () => {
        const validAddresses = [
            'ltc1qg42tkwuuxefutzxezdkdel39gfstuap288mfea', // Bech32
            'LTC1QG42TKWUUXEFUTZXEZDKDEL39GFSTUAP288MFEA', // Bech32 fully uppercase
            'LM2WMpR1Rp6j3Sa59cMXMs1SPzj9eXpGc1', // Legacy
            'LTC1X5HWSAYmpEQJzDYxowuFBvAozZM9Mn', // Legacy that starts like a Bech32 address
            'MQMcJhpWHYVeQArcZR3sBgyPZxxRtnH441', // P2SH
            '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy' // P2SH with the legacy 3 prefix shared with Bitcoin
        ];
        it('should validate valid Litecoin addresses', () => {
            validAddresses.forEach(addr => {
                expect(testLitecoin().test(addr)).toBe(true);
                const result = isWalletValid(addr, { chains: [WalletType.LITECOIN] });
                expect(result.valid).toBe(true);
                expect(result.type).toBe(WalletType.LITECOIN);
            });
        });

        it('should reject Litecoin addresses with a wrong checksum', () => {
            const invalidAddresses = [
                'ltc1qg42tkwuuxefutzxezdkdel39gfstuap288mfeb', // Last character mistyped
                'LTC1QG42TKWUUXEFUTZXEZDKDEL39GFSTUAP288MFEB', // Last character mistyped
                'LM2WMpR1Rp6j3Sa59cMXMs1SPzj9eXpGc2', // Last character mistyped
                'L0tpS3TaYh3R8y6G169y5a9y6G169y5a9y', // Contains 0, which Base58 excludes
                'ltc1q063s48wwx45y2y7zz6pf70x96009942d93g3k5',
                'LQtpS3TaYh3R8y6G169y5a9y6G169y5a9y',
            ];
            invalidAddresses.forEach(addr => {
                expect(testLitecoin().test(addr)).toBe(true);
                expect(isWalletValid(addr, { chains: [WalletType.LITECOIN] }).valid).toBe(false);
            });
        });

        it('should report fully uppercase Litecoin addresses as Litecoin rather than Solana', () => {
            expect(isWalletValid('LTC1QG42TKWUUXEFUTZXEZDKDEL39GFSTUAP288MFEA')).toEqual({ valid: true, type: WalletType.LITECOIN });
            expect(isWalletValid('LTC1qg42tkwuuxefutzxezdkdel39gfstuap288mfea', { chains: [WalletType.LITECOIN] }).valid).toBe(false);
        });

        it('should not accept a mistyped Bitcoin 3 address as Litecoin', () => {
            expect(isWalletValid('3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLz').valid).toBe(false);
        });
    });

    describe('Dogecoin', () => {
        const validAddresses = [
            'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L',
            'DBXu2kgc3xtvCUWFcxFE3r9hEYgmuaaCyD',
            'A4P9hrGY87f2ZC6oRMiRYuU8EtCniT44Sk' // P2SH
        ];
        it('should validate valid Dogecoin addresses', () => {
            validAddresses.forEach(addr => {
                expect(testDogecoin().test(addr)).toBe(true);
                const result = isWalletValid(addr, { chains: [WalletType.DOGECOIN] });
                expect(result.valid).toBe(true);
                expect(result.type).toBe(WalletType.DOGECOIN);
            });
        });

        it('should reject Dogecoin addresses with a wrong checksum', () => {
            const invalidAddresses = [
                'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7M', // Last character mistyped
                'D0S76q997iL4d4c539k7fA6k4q997iL4d', // Contains 0, which Base58 excludes
                'DS76q997iL4d4c539k7fA6k4q997iL4d4c',
                'DQH5N4aX4S1p3Z3M8N7J9J3G2J3M8N7J9',
            ];
            invalidAddresses.forEach(addr => {
                expect(testDogecoin().test(addr)).toBe(true);
                expect(isWalletValid(addr, { chains: [WalletType.DOGECOIN] }).valid).toBe(false);
            });
        });
    });

    describe('Sui', () => {
        const validAddresses = [
            '0x1a052c15a0c3241b1842b1096053f0b2a8d3ccdd5a747926b471e956bc1b38f8',
            '0x0000000000000000000000000000000000000000000000000000000000000002'
        ];
        it('should validate valid Sui addresses', () => {
            validAddresses.forEach(addr => {
                expect(testSui().test(addr)).toBe(true);
                const result = isWalletValid(addr, { chains: [WalletType.SUI] });
                expect(result.valid).toBe(true);
                expect(result.type).toBe(WalletType.SUI);
            });
        });
    });

    describe('Aptos', () => {
        const validAddresses = [
            '0x83e24403164007f3544d03e92e5e1e76b1f236e7a63d91f24d9c4912e75e927c'
        ];
        it('should validate valid Aptos addresses', () => {
            validAddresses.forEach(addr => {
                expect(testAptos().test(addr)).toBe(true);
                const result = isWalletValid(addr, { chains: [WalletType.APTOS] });
                expect(result.valid).toBe(true);
                expect(result.type).toBe(WalletType.APTOS);
            });
        });

        it('should report the format shared with Sui as Sui when both chains are allowed', () => {
            validAddresses.forEach(addr => {
                expect(isWalletValid(addr)).toEqual({ valid: true, type: WalletType.SUI });
            });
        });
    });

    describe('TON', () => {
        const validAddresses = [
            'EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N', // Bounceable
            'UQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqEBI', // Non bounceable
            'kQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqKYH', // Testnet bounceable
            '0QCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqPvC', // Testnet non bounceable
            'Ef8zMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzM0vF', // Masterchain
            'EQDKbjIcfM6ezt8KjKJJLshZJJSqX7XOA4ff-W72r5gqPrHF', // URL safe base64
            'EQDKbjIcfM6ezt8KjKJJLshZJJSqX7XOA4ff+W72r5gqPrHF' // Standard base64
        ];
        it('should validate valid TON addresses', () => {
            validAddresses.forEach(addr => {
                expect(testTon().test(addr)).toBe(true);
                const result = isWalletValid(addr, { chains: [WalletType.TON] });
                expect(result.valid).toBe(true);
                expect(result.type).toBe(WalletType.TON);
            });
        });

        it('should validate raw TON addresses', () => {
            const rawAddresses = [
                '0:ca6e321c7cce9ecedf0a8ca2492ec8592494aa5fb5ce0387dff96ef6af982a3e', // Basechain
                '0:CA6E321C7CCE9ECEDF0A8CA2492EC8592494AA5FB5CE0387DFF96EF6AF982A3E', // Uppercase hex
                '-1:3333333333333333333333333333333333333333333333333333333333333333', // Masterchain
            ];
            rawAddresses.forEach(addr => {
                expect(isWalletValid(addr)).toEqual({ valid: true, type: WalletType.TON });
            });
        });

        it('should reject malformed raw TON addresses', () => {
            const hash = 'ca6e321c7cce9ecedf0a8ca2492ec8592494aa5fb5ce0387dff96ef6af982a3e';
            const invalidAddresses = [
                `0:${hash.slice(1)}`, // 63 hex characters
                `0:${hash}0`, // 65 hex characters
                `0:${hash.slice(1)}g`, // Not hex
                `128:${hash}`, // Workchain above a signed byte
                `-129:${hash}`, // Workchain below a signed byte
                `00:${hash}`, // Leading zero
                `-0:${hash}`, // Negative zero
                `:${hash}`, // Missing workchain
            ];
            invalidAddresses.forEach(addr => {
                expect(isWalletValid(addr, { chains: [WalletType.TON] }).valid).toBe(false);
            });
        });

        it('should reject TON addresses with a wrong checksum or tag', () => {
            const invalidAddresses = [
                'EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2M', // Last character mistyped
                'UQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N', // Tag changed without its checksum
                'KQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqEmq', // Unknown tag with a matching checksum
                'EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8GB0aH',
            ];
            invalidAddresses.forEach(addr => {
                expect(testTon().test(addr)).toBe(true);
                expect(isWalletValid(addr, { chains: [WalletType.TON] }).valid).toBe(false);
            });
        });
    });

    describe('Mazacoin', () => {
        const validAddresses = [
            'MD7N5bMQxxZ37KLJ2Xte1nKZBZeoiae3LS', // P2PKH taken from a MazaCoin mainnet block
            'MJTJxU9XG5SpK4wySnjeWDRkWEKLabbkLD', // P2PKH
            '4gWasxcKk3avCgnkNDZDy4MvnPpogpNRgM', // P2SH
            '51vzfs5ZaUxSMKreLZrPzroop2qcnSjYhy', // P2SH that starts with 5
            'MCreateBeeMainXXXXXXXXXXXXXXVQWqkH', // P2PKH from MazaCoin chainparams
            '4xscpVDbThrWVk4GD177JqniTvZ8RPa6qo', // P2SH community fund address from MazaCoin chainparams
            'maza1q33dneu5c3ycw9cglvfsh9fakv6w6suuaka8pju', // Bech32 P2WPKH
            'MAZA1Q33DNEU5C3YCW9CGLVFSH9FAKV6W6SUUAKA8PJU', // Bech32 fully uppercase
            'maza1qmdjw0g6fxxdkkdhzt0tkltszcyy2mp6dml3lctgvjmmxf9pv9q6sjrht22', // Bech32 P2WSH
        ];
        it('should validate valid Mazacoin addresses', () => {
            validAddresses.forEach(addr => {
                expect(testMazacoin().test(addr)).toBe(true);
                const result = isWalletValid(addr, { chains: [WalletType.MAZACOIN] });
                expect(result.valid).toBe(true);
                expect(result.type).toBe(WalletType.MAZACOIN);
            });
        });

        it('should reject Mazacoin addresses with a wrong checksum', () => {
            const invalidAddresses = [
                'MD7N5bMQxxZ37KLJ2Xte1nKZBZeoiae3L4', // Last character mistyped
                '4gWasxcKk3avCgnkNDZDy4MvnPpogpNRg4', // Last character mistyped
                'maza1q33dneu5c3ycw9cglvfsh9fakv6w6suuaka8pjv', // Last character mistyped
            ];
            invalidAddresses.forEach(addr => {
                expect(testMazacoin().test(addr)).toBe(true);
                expect(isWalletValid(addr, { chains: [WalletType.MAZACOIN] }).valid).toBe(false);
            });
        });

        it('should stay disabled unless Mazacoin is listed in chains', () => {
            expect(isWalletValid('4gWasxcKk3avCgnkNDZDy4MvnPpogpNRgM').valid).toBe(false);
            expect(isWalletValid('51vzfs5ZaUxSMKreLZrPzroop2qcnSjYhy').valid).toBe(false);
            expect(isWalletValid('maza1q33dneu5c3ycw9cglvfsh9fakv6w6suuaka8pju').valid).toBe(false);
            expect(isWalletValid('4gWasxcKk3avCgnkNDZDy4MvnPpogpNRgM', { chains: [WalletType.BITCOIN] }).valid).toBe(false);
            expect(isWalletValid('MD7N5bMQxxZ37KLJ2Xte1nKZBZeoiae3LS')).toEqual({ valid: true, type: WalletType.LITECOIN });
            expect(isWalletValid('MD7N5bMQxxZ37KLJ2Xte1nKZBZeoiae3LS', { chains: [WalletType.LITECOIN, WalletType.MAZACOIN] })).toEqual({ valid: true, type: WalletType.LITECOIN });
        });

        it('should reject bech32m addresses because MazaCoin only uses BIP 173 bech32', () => {
            const bech32mAddresses = [
                'maza1pqqqsyqcyq5rqwzqfpg9scrgwpugpzysnzs23v9ccrydpk8qarc0suefg5f', // Version 1 with a bech32m checksum
                'maza1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnzs23v9ccrydpk8qarc0srjedfh', // Version 0 with a bech32m checksum
            ];
            bech32mAddresses.forEach(addr => {
                expect(testMazacoin().test(addr)).toBe(true);
                expect(isWalletValid(addr, { chains: [WalletType.MAZACOIN] }).valid).toBe(false);
            });
        });

        it('should reject addresses of other chains', () => {
            const invalidAddresses = [
                '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', // Bitcoin P2PKH
                '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy', // Bitcoin P2SH
                'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4', // Bitcoin Bech32
                'LM2WMpR1Rp6j3Sa59cMXMs1SPzj9eXpGc1', // Litecoin legacy
                'ltc1qg42tkwuuxefutzxezdkdel39gfstuap288mfea', // Litecoin Bech32
            ];
            invalidAddresses.forEach(addr => {
                expect(isWalletValid(addr, { chains: [WalletType.MAZACOIN] }).valid).toBe(false);
            });
        });
    });
});
