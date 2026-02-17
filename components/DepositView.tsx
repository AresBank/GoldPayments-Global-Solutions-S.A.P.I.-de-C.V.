
import React, { useState } from 'react';
import { Wallet } from '../services/walletService';
import { InformationCircleIcon, DevicePhoneMobileIcon, BanknotesIcon, DocumentTextIcon, ClipboardDocumentCheckIcon, CheckCircleIcon } from './Icons';

interface DepositViewProps {
    wallet: Wallet;
    onClose: () => void;
}

const depositData = {
    amount: '500.00',
    currency: 'MXN',
    clabe: '710969000088052401',
    expiry: '20/02/2026'
};

const InfoRow: React.FC<{ label: string; value: string; onCopy: () => void; isCopied: boolean; subtext?: string }> = ({ label, value, onCopy, isCopied, subtext }) => (
    <div className="bg-black/30 border border-white/20 rounded-lg p-4 flex justify-between items-center">
        <div>
            <p className="text-sm text-white/70">{label}</p>
            <p className="text-2xl font-mono text-white mt-1">{value}</p>
            {subtext && <p className="text-xs text-white/50 mt-1">{subtext}</p>}
        </div>
        <button onClick={onCopy} className={`w-24 h-10 flex items-center justify-center font-semibold rounded-lg transition-all duration-300 ${isCopied ? 'bg-green-500 text-white' : 'bg-white/20 text-white/80 hover:bg-white/30'}`}>
            {isCopied ? <CheckCircleIcon className="w-5 h-5" /> : 'Copy'}
        </button>
    </div>
);

const InstructionStep: React.FC<{ icon: React.ReactNode; text: string }> = ({ icon, text }) => (
    <div className="flex items-start">
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-[#D4AF37]">
            {icon}
        </div>
        <p className="ml-4 text-white/90">{text}</p>
    </div>
);

const DepositView: React.FC<DepositViewProps> = ({ wallet, onClose }) => {
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const handleCopy = (text: string, field: 'amount' | 'clabe') => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <h2 className="text-4xl font-display text-white">Deposit Funds</h2>
                <button onClick={onClose} className="text-2xl text-white/70 hover:text-white transition-colors">&times;</button>
            </div>
            
            <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 text-sm rounded-lg p-4 flex items-start">
                <InformationCircleIcon className="w-5 h-5 mr-3 flex-shrink-0" />
                <p>Ensure you enter the exact amount shown below when making the transaction.</p>
            </div>

            <div className="space-y-4">
                <InfoRow 
                    label="Deposit Amount" 
                    value={`${depositData.amount} ${depositData.currency}`} 
                    onCopy={() => handleCopy(depositData.amount, 'amount')}
                    isCopied={copiedField === 'amount'}
                />
                <InfoRow 
                    label="CLABE Number" 
                    value={depositData.clabe} 
                    subtext={`Valid until ${depositData.expiry}`}
                    onCopy={() => handleCopy(depositData.clabe, 'clabe')}
                    isCopied={copiedField === 'clabe'}
                />
            </div>
            
            <button 
                onClick={onClose}
                className="w-full bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity"
            >
                Continue
            </button>

            <div className="bg-black/20 border border-white/10 rounded-lg p-6">
                <h3 className="text-xl font-display text-[#D4AF37] mb-6">How to pay with SPEI?</h3>
                <div className="space-y-6">
                    <InstructionStep 
                        icon={<DevicePhoneMobileIcon />}
                        text='Log in to your online or mobile banking and select "Transfer" or "Send".'
                    />
                    <InstructionStep 
                        icon={<BanknotesIcon />}
                        text="Make the deposit to this CLABE account for the exact specified amount."
                    />
                    <InstructionStep 
                        icon={<DocumentTextIcon />}
                        text="Confirm the transfer, and the funds will appear in your GoldPayments wallet shortly."
                    />
                </div>
            </div>
        </div>
    );
};

export default DepositView;
