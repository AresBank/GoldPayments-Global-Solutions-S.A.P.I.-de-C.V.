
import React, { useState } from 'react';
import Card from './Card';
import { EyeIcon, EyeSlashIcon, LockClosedIcon, Cog6ToothIcon, GoogleWalletIcon } from './Icons';

const cardData = {
    number: '3782 822463 10005',
    expiry: '12/28',
    cvc: '1234',
    lastFour: '1005',
    holderName: 'Oscar Bueno'
};

const CardsView: React.FC = () => {
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [isAddedToWallet, setIsAddedToWallet] = useState(false);

  const handleAddToWallet = () => {
      setIsAddedToWallet(true);
      setTimeout(() => setIsAddedToWallet(false), 2000);
  }

  return (
    <div className="space-y-8">
      <h2 className="text-4xl font-display text-white">Card Management</h2>
      <p className="text-white/70 max-w-2xl">
        Oversee your virtual and physical cards from a secure, PCI-DSS compliant token vault. Toggle visibility, set limits, or freeze your card instantly.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="aspect-[1.586/1] w-full max-w-lg mx-auto rounded-2xl p-1 bg-gradient-to-br from-[#D4AF37] to-yellow-200">
            <div className="relative w-full h-full bg-[#050505] rounded-xl p-6 flex flex-col justify-between overflow-hidden">
                {/* Frosted Glass Effect Overlay */}
                <div className="absolute top-0 left-0 w-full h-full bg-black/10 backdrop-blur-sm"></div>

                {/* Content */}
                <div className="relative z-10 flex justify-between items-start">
                    <h3 className="font-display text-2xl text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">GoldPayments</h3>
                    <p className="font-bold text-white/80">BLACK</p>
                </div>
                <div className="relative z-10">
                    <div className="w-12 h-8 bg-gradient-to-r from-yellow-200 to-yellow-500 rounded-md"></div>
                    <div className="font-mono text-xl md:text-2xl tracking-widest text-white/90 mt-4">
                        {detailsVisible ? cardData.number : `**** ****** *${cardData.lastFour}`}
                    </div>
                    <div className="flex justify-between items-end mt-4">
                        <div>
                            <p className="text-xs text-white/50">VALID THRU</p>
                            <p className="font-mono text-white">{detailsVisible ? cardData.expiry : '**/**'}</p>
                        </div>
                        <div className="text-right">
                             <p className="text-xs text-white/50">CVC</p>
                            <p className="font-mono text-white">{detailsVisible ? '****' : '****'}</p>
                        </div>
                        <p className="font-display text-xl text-white">{cardData.holderName}</p>
                    </div>
                </div>
            </div>
          </div>
        </div>
        
        <Card className="flex flex-col">
          <h3 className="text-lg font-bold font-display text-[#D4AF37] mb-4">Card Controls</h3>
          <div className="space-y-4 flex-grow">
            <button 
              onClick={() => setDetailsVisible(!detailsVisible)}
              className="w-full flex items-center justify-start text-left bg-black/30 hover:bg-black/50 border border-white/20 text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
              {detailsVisible ? <EyeSlashIcon /> : <EyeIcon />}
              <span className="ml-3">{detailsVisible ? 'Hide Details' : 'Show Details'}</span>
            </button>
            <button className="w-full flex items-center justify-start text-left bg-black/30 hover:bg-black/50 border border-white/20 text-white font-bold py-3 px-4 rounded-lg transition-colors">
              <LockClosedIcon />
              <span className="ml-3">Freeze Card</span>
            </button>
             <button className="w-full flex items-center justify-start text-left bg-black/30 hover:bg-black/50 border border-white/20 text-white font-bold py-3 px-4 rounded-lg transition-colors">
              <Cog6ToothIcon />
              <span className="ml-3">Set Spending Limits</span>
            </button>
            <button 
                onClick={handleAddToWallet}
                disabled={isAddedToWallet}
                className="w-full flex items-center justify-start text-left bg-black/30 hover:bg-black/50 border border-white/20 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-green-500/20 disabled:text-green-400">
              <GoogleWalletIcon />
              <span className="ml-3">{isAddedToWallet ? 'Added to Wallet!' : 'Add to Google Wallet'}</span>
            </button>
          </div>
          <div className="mt-6">
             <button className="w-full bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity">
                Request Physical Card
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CardsView;
