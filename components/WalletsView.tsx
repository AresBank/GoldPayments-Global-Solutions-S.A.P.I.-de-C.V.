
import React, 'react';
import Card from './Card';
import { wallets, Wallet } from '../services/walletService';
import DepositView from './DepositView';

const WalletsView: React.FC = () => {
  const [view, setView] = React.useState<'list' | 'deposit'>('list');
  const [selectedWallet, setSelectedWallet] = React.useState<Wallet | null>(null);

  const handleAddFundsClick = (wallet: Wallet) => {
    if (wallet.currency === 'MXN') { // Only enable for MXN for this demo
        setSelectedWallet(wallet);
        setView('deposit');
    }
  };

  if (view === 'deposit' && selectedWallet) {
    return <DepositView wallet={selectedWallet} onClose={() => setView('list')} />;
  }

  return (
    <div className="space-y-8">
      <h2 className="text-4xl font-display text-white">Multi-Wallets</h2>
      <p className="text-white/70 max-w-2xl">
        Manage your global finances effortlessly. Each wallet is linked to your master account, providing seamless currency conversion and real-time balance updates.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {wallets.map((wallet) => (
          <Card key={wallet.currency}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/70 text-sm">{wallet.name}</p>
                <p className="text-4xl font-bold text-white mt-2">{wallet.symbol}{wallet.balance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
              </div>
              <div className="text-4xl">{wallet.flag}</div>
            </div>
            <div className="mt-6 flex space-x-2">
                <button 
                    onClick={() => handleAddFundsClick(wallet)}
                    disabled={wallet.currency !== 'MXN'}
                    className="flex-1 bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Add Funds
                </button>
                <button className="flex-1 bg-black/30 border border-white/20 text-white font-bold py-2 px-4 rounded-lg hover:bg-black/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Withdraw
                </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default WalletsView;
