
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from './Card';
import { BanknotesIcon, ArrowsRightLeftIcon } from './Icons';
import { fetchTransactions, Transaction } from '../services/openBankingAPI';
import { getTotalUSDBalance } from '../services/walletService';

const chartData = [
  { name: 'Jan', flow: 4000 },
  { name: 'Feb', flow: 3000 },
  { name: 'Mar', flow: 5000 },
  { name: 'Apr', flow: 4500 },
  { name: 'May', flow: 6000 },
  { name: 'Jun', flow: 5800 },
  { name: 'Jul', flow: 7200 },
];

const getStatusPill = (status: Transaction['status']) => {
    switch (status) {
        case 'Completed':
            return <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400">{status}</span>;
        case 'Pending':
            return <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-400">{status}</span>;
        case 'Failed':
             return <span className="px-2 py-1 text-xs rounded-full bg-red-500/20 text-red-400">{status}</span>;
    }
}

const TransactionRow: React.FC<{ t: Transaction }> = ({ t }) => {
    const isIncoming = t.type === 'Incoming';
    const amountFormatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: t.currency }).format(t.amount);
    
    return (
        <tr className="border-b border-white/10 last:border-none hover:bg-black/20">
            <td className="p-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isIncoming ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                   {isIncoming ? <BanknotesIcon /> : <ArrowsRightLeftIcon />}
                </div>
            </td>
            <td className="p-3">
                <p className="font-medium text-white">{t.from}</p>
                <p className="text-xs text-white/50">{t.description}</p>
            </td>
            <td className={`p-3 font-mono text-right ${isIncoming ? 'text-green-400' : 'text-red-400'}`}>{amountFormatted}</td>
            <td className="p-3 text-right">
                {getStatusPill(t.status)}
            </td>
        </tr>
    );
};

const SkeletonRow = () => (
    <tr className="border-b border-white/10 last:border-none">
        <td className="p-3"><div className="w-8 h-8 rounded-full bg-white/10 animate-pulse"></div></td>
        <td className="p-3">
            <div className="h-4 w-3/4 rounded bg-white/10 animate-pulse"></div>
            <div className="h-3 w-1/2 rounded bg-white/10 animate-pulse mt-2"></div>
        </td>
        <td className="p-3"><div className="h-4 w-2/3 ml-auto rounded bg-white/10 animate-pulse"></div></td>
        <td className="p-3"><div className="h-6 w-20 ml-auto rounded-full bg-white/10 animate-pulse"></div></td>
    </tr>
)

const DashboardView: React.FC = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const totalBalanceUSD = getTotalUSDBalance();

    useEffect(() => {
        const loadTransactions = async () => {
            try {
                setIsLoading(true);
                const data = await fetchTransactions();
                setTransactions(data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch transactions.');
            } finally {
                setIsLoading(false);
            }
        };

        loadTransactions();
    }, []);

  return (
    <div className="space-y-8">
      <h2 className="text-4xl font-display text-white">Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
            <h3 className="text-sm font-medium text-white/70">Total Balance</h3>
            <p className="text-3xl font-bold text-[#D4AF37] mt-2">
                {totalBalanceUSD.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            </p>
            <p className="text-xs text-white/50">USD Equivalent</p>
        </Card>
        <Card>
            <h3 className="text-sm font-medium text-white/70">Monthly Inflow</h3>
            <p className="text-3xl font-bold text-green-400 mt-2">$128,450.00</p>
            <p className="text-xs text-white/50">+5.2% vs last month</p>
        </Card>
        <Card>
            <h3 className="text-sm font-medium text-white/70">Monthly Outflow</h3>
            <p className="text-3xl font-bold text-red-400 mt-2">$76,120.50</p>
            <p className="text-xs text-white/50">+2.1% vs last month</p>
        </Card>
        <Card>
            <h3 className="text-sm font-medium text-white/70">Active Cards</h3>
            <p className="text-3xl font-bold text-white mt-2">3 Virtual, 1 Physical</p>
            <p className="text-xs text-white/50">Fully managed</p>
        </Card>
      </div>

      <Card className="h-96">
        <h3 className="text-lg font-bold font-display text-[#D4AF37]">Golden Flow</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 30, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.1)" />
            <Tooltip contentStyle={{ backgroundColor: '#050505', border: '1px solid #D4AF37' }} />
            <Area type="monotone" dataKey="flow" stroke="#D4AF37" fillOpacity={1} fill="url(#colorFlow)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      
      <Card>
        <h3 className="text-lg font-bold font-display text-[#D4AF37] mb-4">Recent Transactions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#D4AF37]/20">
                <th className="p-3 text-sm font-semibold text-white/70"></th>
                <th className="p-3 text-sm font-semibold text-white/70">Details</th>
                <th className="p-3 text-sm font-semibold text-white/70 text-right">Amount</th>
                <th className="p-3 text-sm font-semibold text-white/70 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                </>
              ) : error ? (
                <tr>
                    <td colSpan={4} className="text-center py-8 text-red-400">{error}</td>
                </tr>
              ) : (
                transactions.map(t => <TransactionRow key={t.id} t={t} />)
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default DashboardView;
