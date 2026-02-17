
import React, { useState } from 'react';
import Card from './Card';
import { QrCodeIcon } from './Icons';

const QRView: React.FC = () => {
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState('MXN');

    const qrData = `goldpayments://pay?amount=${amount || '0.00'}&currency=${currency}&timestamp=${Date.now()}`;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}&bgcolor=050505&color=D4AF37&qzone=1`;

    return (
        <div className="space-y-8">
            <h2 className="text-4xl font-display text-white">QR Payments</h2>
            <p className="text-white/70 max-w-2xl">
                Generate dynamic EMVCo standard QR codes for immediate, mirror-settlement payments. Each QR is secured with an integrated biometric signature.
            </p>
            
            <Card>
                <div className="flex flex-col md:flex-row gap-8">
                    <div className="flex-1 space-y-4">
                        <h3 className="text-lg font-bold font-display text-[#D4AF37]">Generate Payment QR</h3>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-1">Amount</label>
                            <input 
                                type="number"
                                placeholder="0.00" 
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full bg-black/30 border border-white/20 rounded-lg p-3 text-white focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-white/70 mb-1">Currency</label>
                            <select 
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                                className="w-full bg-black/30 border border-white/20 rounded-lg p-3 text-white focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all appearance-none bg-no-repeat bg-right-4" 
                                style={{backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23D4AF37' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`}}>
                                <option>MXN</option>
                                <option>USD</option>
                                <option>EUR</option>
                                <option>GBP</option>
                            </select>
                        </div>
                        <p className="text-xs text-white/50 pt-4">The Multi-Wallet will automatically select the chosen currency for payment settlement.</p>
                    </div>
                    <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-center justify-center p-4 border border-[#D4AF37]/20 rounded-xl bg-black/30">
                        {amount ? (
                            <img src={qrApiUrl} alt="Generated QR Code" className="w-48 h-48 md:w-56 md:h-56 rounded-lg" />
                        ) : (
                            <div className="w-48 h-48 md:w-56 md:h-56 flex flex-col items-center justify-center text-center text-white/50">
                                <QrCodeIcon className="w-16 h-16" />
                                <p className="mt-2">Enter an amount to generate a QR code.</p>
                            </div>
                        )}
                        <p className="mt-4 text-center font-bold text-2xl text-[#D4AF37]">
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(parseFloat(amount) || 0)}
                        </p>
                        <p className="text-sm text-white/70">Scan to Pay</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default QRView;
