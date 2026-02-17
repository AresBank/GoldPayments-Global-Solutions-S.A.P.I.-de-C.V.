
export interface Wallet {
    currency: 'MXN' | 'USD' | 'EUR' | 'GBP';
    symbol: string;
    name: string;
    balance: number;
    flag: string;
}

export const wallets: Wallet[] = [
  { currency: 'MXN', symbol: '$', name: 'Mexican Peso', balance: 2540830.50, flag: '🇲🇽' },
  { currency: 'USD', symbol: '$', name: 'US Dollar', balance: 1245678.90, flag: '🇺🇸' },
  { currency: 'EUR', symbol: '€', name: 'Euro', balance: 850210.75, flag: '🇪🇺' },
  { currency: 'GBP', symbol: '£', name: 'British Pound', balance: 420115.20, flag: '🇬🇧' },
];

// Mock exchange rates to USD for dashboard calculation
const exchangeRatesToUSD = {
    'USD': 1,
    'MXN': 0.055, // 1 USD ~ 18.18 MXN
    'EUR': 1.08,  // 1 EUR ~ 1.08 USD
    'GBP': 1.27   // 1 GBP ~ 1.27 USD
};

export const getWalletBalance = (currency: 'MXN' | 'USD' | 'EUR' | 'GBP' | string): number => {
    const wallet = wallets.find(w => w.currency === currency);
    return wallet ? wallet.balance : 0;
}

export const getTotalUSDBalance = (): number => {
    return wallets.reduce((total, wallet) => {
        const rate = exchangeRatesToUSD[wallet.currency];
        return total + (wallet.balance * rate);
    }, 0);
};
