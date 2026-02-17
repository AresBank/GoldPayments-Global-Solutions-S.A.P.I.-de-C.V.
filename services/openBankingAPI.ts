
export interface Transaction {
  id: string;
  type: 'Incoming' | 'Outgoing';
  from: string;
  description: string;
  amount: number;
  currency: 'USD' | 'MXN' | 'EUR' | 'GBP';
  status: 'Completed' | 'Pending' | 'Failed';
  timestamp: string;
}

const mockTransactions: Transaction[] = [
    { id: 'txn_1', type: 'Incoming', from: 'Stripe Payout', description: 'Monthly Revenue', amount: 15230.00, currency: 'USD', status: 'Completed', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_2', type: 'Outgoing', from: 'Cross-border to DE', description: 'Supplier Payment', amount: -5000.00, currency: 'EUR', status: 'Completed', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_3', type: 'Incoming', from: 'SPEI Transfer', description: 'Client Invoice #INV-00123', amount: 89500.00, currency: 'MXN', status: 'Completed', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_4', type: 'Outgoing', from: 'WeWork', description: 'Office Rent', amount: -5500.00, currency: 'USD', status: 'Pending', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_5', type: 'Outgoing', from: 'AWS', description: 'Cloud Services', amount: -1850.75, currency: 'USD', status: 'Completed', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_6', type: 'Outgoing', from: 'Payroll Run', description: 'Salaries - July', amount: -45000.00, currency: 'USD', status: 'Completed', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_7', type: 'Incoming', from: 'Investor Wire', description: 'Seed Round Tranche 2', amount: 250000.00, currency: 'USD', status: 'Completed', timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_8', type: 'Outgoing', from: 'Inter-wallet Transfer', description: 'USD to GBP Wallet', amount: -10000.00, currency: 'USD', status: 'Completed', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'txn_9', type: 'Incoming', from: 'Shopify Payout', description: 'E-commerce Sales', amount: 7340.50, currency: 'USD', status: 'Completed', timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
];

export const fetchTransactions = (): Promise<Transaction[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockTransactions);
    }, 1500); // Simulate network delay
  });
};
