
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import Card from './Card';
import { ArrowsRightLeftIcon, FingerPrintIcon, CheckCircleIcon, CubeIcon, SparklesIcon } from './Icons';
import { fetchTransactions } from '../services/openBankingAPI';
import { getWalletBalance } from '../services/walletService';

// --- START of Gemini Integration Logic ---
// NOTE: API KEY is automatically provided by the execution environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface GeminiTransferDetails {
    beneficiaryName: string;
    beneficiaryAccount: string;
    amount: string;
    currency: string;
    concept?: string;
}

const analyzeTransfer = async (details: GeminiTransferDetails): Promise<string> => {
    if (!details.amount || !details.beneficiaryName || !details.concept) {
        return "Provide more details for a complete analysis.";
    }

    const prompt = `
        Act as a top-tier financial security analyst for a luxury fintech service called GoldPayments.
        Your task is to analyze the following outgoing transfer details and provide a concise, one-sentence security tip or alert for the user.
        The tone should be professional, reassuring, and sharp.

        - If the transfer seems normal, provide a positive confirmation.
        - If there are any potential red flags (e.g., vague concept, unusual beneficiary name, large amount to a new personal account), raise a polite but clear alert.
        - Focus on common scam patterns like "urgent payment," "investment opportunity," "fee payment for lottery win," etc.
        - Do not refuse to answer. Provide analysis based on the data.
        - Start warnings with a warning emoji (⚠️).
        - Start positive confirmations with a gold checkmark emoji (✅).

        Transfer Details:
        - Beneficiary Name: ${details.beneficiaryName}
        - Beneficiary Account: ${details.beneficiaryAccount} (Analyze the name, not the number)
        - Amount: ${details.amount} ${details.currency}
        - Concept: ${details.concept}

        Your concise analysis:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        const text = response.text;
        
        if (text) {
             return text.trim();
        }
        return "Could not analyze the transfer at this time.";

    } catch (error) {
        console.error("Gemini API Error:", error);
        return "AI analysis is currently unavailable.";
    }
};
// --- END of Gemini Integration Logic ---


type TransferStep = 'form' | 'confirm' | 'authenticating' | 'success';
type TransferType = 'spei' | 'cross-border' | 'gaming';

interface TransferDetails {
    type: TransferType;
    beneficiaryName: string;
    beneficiaryAccount: string; // Can be CLABE, IBAN, Player ID
    amount: string;
    currency: string;
    concept?: string;
    beneficiaryBank?: string; // Can be Bank or Casino Name
}

const DAILY_LIMIT = 100000;
const MONTHLY_LIMIT = 500000;

const LimitIndicator: React.FC<{title: string; used: number; limit: number; isLoading: boolean}> = ({ title, used, limit, isLoading }) => {
    if (isLoading) {
        return (
            <div>
                <div className="flex justify-between items-center mb-1">
                    <div className="h-4 w-1/4 rounded bg-white/10 animate-pulse"></div>
                    <div className="h-3 w-1/3 rounded bg-white/10 animate-pulse"></div>
                </div>
                <div className="w-full bg-black/30 rounded-full h-2.5 animate-pulse">
                    <div className="bg-white/10 h-2.5 rounded-full" style={{ width: `40%` }}></div>
                </div>
            </div>
        );
    }

    const percentage = Math.min((used / limit) * 100, 100);
    const usedFormatted = used.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    const limitFormatted = limit.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });

    return (
        <div>
            <div className="flex justify-between items-center mb-1 text-sm">
                <span className="font-medium text-white/70">{title}</span>
                <span className="font-mono text-white">{usedFormatted} / {limitFormatted}</span>
            </div>
            <div className="w-full bg-black/30 rounded-full h-2.5">
                <div className="bg-gradient-to-r from-yellow-500 to-[#D4AF37] h-2.5 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};


const TransfersView: React.FC = () => {
    const [step, setStep] = useState<TransferStep>('form');
    const [transferType, setTransferType] = useState<TransferType>('spei');
    
    const [formData, setFormData] = useState({
        beneficiaryName: '',
        beneficiaryAccount: '',
        amount: '',
        concept: '',
        beneficiaryBank: '',
        currency: 'MXN'
    });
    
    const [transferDetails, setTransferDetails] = useState<TransferDetails | null>(null);
    const [dailyUsage, setDailyUsage] = useState(0);
    const [monthlyUsage, setMonthlyUsage] = useState(0);
    const [isLoadingLimits, setIsLoadingLimits] = useState(true);
    const [balanceValidationStatus, setBalanceValidationStatus] = useState<'idle' | 'validating' | 'success' | 'error'>('idle');

    const [aiAnalysis, setAiAnalysis] = useState<string>('');
    const [aiAnalysisStatus, setAiAnalysisStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');


    useEffect(() => {
        const calculateUsage = async () => {
            setIsLoadingLimits(true);
            const transactions = await fetchTransactions();
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

            let dailyTotal = 0;
            let monthlyTotal = 0;

            transactions.forEach(t => {
                if (t.type === 'Outgoing') {
                    const transactionDate = new Date(t.timestamp);
                    const amountAbs = Math.abs(t.amount);
                    if (transactionDate >= today) dailyTotal += amountAbs;
                    if (transactionDate >= firstDayOfMonth) monthlyTotal += amountAbs;
                }
            });

            setDailyUsage(dailyTotal);
            setMonthlyUsage(monthlyTotal);
            setIsLoadingLimits(false);
        };

        calculateUsage();
    }, []);

    // Debounce hook and effect for AI analysis
    const useDebounce = (value: any, delay: number) => {
        const [debouncedValue, setDebouncedValue] = useState(value);
        useEffect(() => {
            const handler = setTimeout(() => {
                setDebouncedValue(value);
            }, delay);
            return () => clearTimeout(handler);
        }, [JSON.stringify(value), delay]);
        return debouncedValue;
    };

    const debouncedFormData = useDebounce(formData, 1000);

    useEffect(() => {
        const performAnalysis = async () => {
            if (step === 'form' && debouncedFormData.amount && debouncedFormData.beneficiaryName && debouncedFormData.concept) {
                setAiAnalysisStatus('loading');
                try {
                    const result = await analyzeTransfer({
                        ...debouncedFormData,
                        beneficiaryAccount: 'REDACTED'
                    });
                    setAiAnalysis(result);
                    setAiAnalysisStatus('success');
                } catch (error) {
                    setAiAnalysis('Failed to get AI analysis.');
                    setAiAnalysisStatus('error');
                }
            } else {
                 setAiAnalysisStatus('idle');
                 setAiAnalysis('');
            }
        };
        performAnalysis();
    }, [debouncedFormData, step]);


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
        setBalanceValidationStatus('idle');
    };
    
    const handleTransferTypeChange = (type: TransferType) => {
        setTransferType(type);
        setBalanceValidationStatus('idle');
        setFormData({
            beneficiaryName: '',
            beneficiaryAccount: '',
            amount: '',
            concept: '',
            beneficiaryBank: '',
            currency: type === 'spei' ? 'MXN' : 'USD'
        });
    }

    const handleBalanceValidation = () => {
        setBalanceValidationStatus('validating');
        setTimeout(() => {
            const amount = parseFloat(formData.amount);
            const balance = getWalletBalance(formData.currency);
            
            if (!amount || amount <= 0) {
                 setBalanceValidationStatus('error');
                 return;
            }

            if (balance >= amount) {
                setBalanceValidationStatus('success');
            } else {
                setBalanceValidationStatus('error');
            }
        }, 1500);
    }

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const details: TransferDetails = {
            type: transferType,
            beneficiaryName: formData.beneficiaryName,
            beneficiaryAccount: formData.beneficiaryAccount,
            amount: formData.amount,
            currency: formData.currency,
            ...(transferType === 'spei' && { concept: formData.concept }),
            ...(transferType === 'cross-border' && { beneficiaryBank: formData.beneficiaryBank }),
            ...(transferType === 'gaming' && { beneficiaryBank: formData.beneficiaryName }),
        };
        setTransferDetails(details);
        setStep('confirm');
    };

    const handleConfirm = () => {
        setStep('authenticating');
        setTimeout(() => {
            setStep('success');
        }, 2500);
    };
    
    const resetFlow = () => {
        setStep('form');
        setTransferDetails(null);
        handleTransferTypeChange(transferType); 
    }

    const renderForm = () => {
        const AIAnalysisCard = () => (
            <div className="mt-4 p-4 bg-black/20 rounded-lg border border-white/10 flex items-start">
                <SparklesIcon className="w-8 h-8 text-[#D4AF37] flex-shrink-0 mr-4 mt-1" />
                <div className="flex-grow">
                    <h4 className="font-bold text-white/90">Smart Assistant</h4>
                    {aiAnalysisStatus === 'loading' && (
                         <div className="h-4 w-3/4 rounded bg-white/10 animate-pulse mt-2"></div>
                    )}
                    {aiAnalysisStatus === 'idle' && (
                        <p className="text-sm text-white/70 mt-1">Our AI analyzes your transfer for potential risks in real-time.</p>
                    )}
                     {(aiAnalysisStatus === 'success' || aiAnalysisStatus === 'error') && (
                        <p className={`text-sm mt-1 ${aiAnalysisStatus === 'error' ? 'text-red-400' : 'text-white/70'}`}>{aiAnalysis}</p>
                    )}
                </div>
            </div>
        );

        return (
            <form onSubmit={handleFormSubmit}>
                <div className="flex border-b border-[#D4AF37]/20 mb-6">
                    <button type="button" onClick={() => handleTransferTypeChange('spei')} className={`px-4 md:px-6 py-3 font-semibold transition-colors text-sm md:text-base ${transferType === 'spei' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37]' : 'text-white/70'}`}>
                        National (SPEI)
                    </button>
                    <button type="button" onClick={() => handleTransferTypeChange('cross-border')} className={`px-4 md:px-6 py-3 font-semibold transition-colors text-sm md:text-base ${transferType === 'cross-border' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37]' : 'text-white/70'}`}>
                        International
                    </button>
                     <button type="button" onClick={() => handleTransferTypeChange('gaming')} className={`px-4 md:px-6 py-3 font-semibold transition-colors text-sm md:text-base ${transferType === 'gaming' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37]' : 'text-white/70'}`}>
                        Gaming & Casinos
                    </button>
                </div>

                <div className="space-y-4">
                    {transferType === 'spei' && (
                         <>
                            <InputField name="beneficiaryAccount" label="Beneficiary CLABE" placeholder="18-digit CLABE" value={formData.beneficiaryAccount} onChange={handleInputChange} required />
                            <InputField name="beneficiaryName" label="Beneficiary Name" placeholder="Full name" value={formData.beneficiaryName} onChange={handleInputChange} required />
                            <InputField name="amount" label="Amount (MXN)" placeholder="0.00" type="number" value={formData.amount} onChange={handleInputChange} required />
                            <InputField name="concept" label="Concept" placeholder="Payment concept" value={formData.concept} onChange={handleInputChange} required />
                        </>
                    )}
                    {transferType === 'cross-border' && (
                         <>
                            <InputField name="beneficiaryAccount" label="Beneficiary Account / IBAN" placeholder="Account number or IBAN" value={formData.beneficiaryAccount} onChange={handleInputChange} required />
                            <InputField name="beneficiaryName" label="Beneficiary Name" placeholder="Full name" value={formData.beneficiaryName} onChange={handleInputChange} required />
                            <InputField name="beneficiaryBank" label="Beneficiary Bank (SWIFT/BIC)" placeholder="e.g., CITIUS33" value={formData.beneficiaryBank} onChange={handleInputChange} required />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                <div className="md:col-span-2">
                                    <InputField name="amount" label="Amount to Send" placeholder="0.00" type="number" value={formData.amount} onChange={handleInputChange} required />
                                </div>
                                <CurrencySelector name="currency" label="Currency" value={formData.currency} onChange={handleInputChange} />
                            </div>
                            <div className="text-center p-4 bg-black/20 rounded-lg border border-white/10">
                                <p className="text-white/70 text-sm">Real-time FX Conversion</p>
                                <p className="text-2xl text-[#D4AF37] font-bold">€{ (parseFloat(formData.amount) * 0.916 || 0).toFixed(2) }</p>
                                <p className="text-xs text-white/50">Rate: 1 USD = 0.916 EUR (includes 0.1% fee)</p>
                            </div>
                        </>
                    )}
                    {transferType === 'gaming' && (
                        <>
                            <CasinoSelector name="beneficiaryName" label="Select Casino" value={formData.beneficiaryName} onChange={handleInputChange} />
                            <InputField name="beneficiaryAccount" label="Player ID / Username" placeholder="Your ID at the casino" value={formData.beneficiaryAccount} onChange={handleInputChange} required />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                <div className="md:col-span-2">
                                    <InputField name="amount" label="Amount to Deposit" placeholder="0.00" type="number" value={formData.amount} onChange={handleInputChange} required />
                                </div>
                                <CurrencySelector name="currency" label="Currency" value={formData.currency} onChange={handleInputChange} />
                            </div>
                        </>
                    )}
                     <div className="p-3 bg-black/20 rounded-lg border border-white/10">
                        <button type="button" onClick={handleBalanceValidation} disabled={balanceValidationStatus === 'validating' || !formData.amount} className="w-full text-sm text-center bg-black/30 border border-white/20 text-white font-bold py-2 px-4 rounded-lg hover:bg-black/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {balanceValidationStatus === 'validating' ? 'Validating...' : `Validate Balance in ${formData.currency} Wallet`}
                        </button>
                        {balanceValidationStatus === 'success' && <p className="text-center text-xs text-green-400 mt-2">Sufficient funds confirmed.</p>}
                        {balanceValidationStatus === 'error' && <p className="text-center text-xs text-red-400 mt-2">Insufficient funds in selected wallet.</p>}
                    </div>
                </div>

                <AIAnalysisCard />

                <div className="mt-8">
                    <button 
                        type="submit" 
                        disabled={balanceValidationStatus !== 'success'}
                        className="w-full flex items-center justify-center bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ArrowsRightLeftIcon />
                        <span className="ml-2">Authorize Transfer</span>
                    </button>
                </div>
            </form>
        );
    }

    const renderConfirm = () => (
        <div className="text-white">
            <h3 className="text-2xl font-display text-center text-[#D4AF37] mb-6">Confirm Transfer</h3>
            <div className="space-y-4 text-sm">
                <div className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                    <span className="text-white/70">To</span>
                    <span className="font-semibold text-right">{transferDetails?.beneficiaryBank || transferDetails?.beneficiaryName}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                    <span className="text-white/70">{transferType === 'gaming' ? 'Player ID' : 'Account/CLABE'}</span>
                    <span className="font-mono text-right">...{transferDetails?.beneficiaryAccount.slice(-4)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-black/20 rounded-lg">
                    <span className="text-white/70">Amount</span>
                    <span className="font-semibold text-right">{parseFloat(transferDetails?.amount || '0').toLocaleString('en-US', { style: 'currency', currency: transferDetails?.currency || 'USD' })}</span>
                </div>
                <div className="border-t border-white/10 my-4"></div>
                <div className="flex justify-between items-center p-3">
                    <span className="text-white/70">Fee</span>
                    <span className="font-semibold text-right">{parseFloat('5').toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
                </div>
                <div className="flex justify-between items-center p-3 text-lg">
                    <span className="font-bold">Total Debit</span>
                    <span className="font-bold text-[#D4AF37] text-right">{ (parseFloat(transferDetails?.amount || '0') + 5).toLocaleString('en-US', { style: 'currency', currency: transferDetails?.currency || 'USD' }) }</span>
                </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
                 <button onClick={() => setStep('form')} className="w-full bg-black/30 border border-white/20 text-white font-bold py-3 px-4 rounded-lg hover:bg-black/50 transition-colors">
                    Cancel
                </button>
                <button onClick={handleConfirm} className="w-full flex items-center justify-center bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity">
                    Confirm & Authenticate
                </button>
            </div>
        </div>
    );
    
    const renderAuthenticating = () => (
        <div className="flex flex-col items-center justify-center text-center p-8 min-h-[300px]">
            <FingerPrintIcon className="w-16 h-16 text-[#D4AF37] animate-pulse" />
            <p className="mt-4 font-bold text-lg">Biometric Scan in Progress</p>
            <p className="text-sm text-white/70">Please authenticate to authorize this transfer.</p>
        </div>
    );
    
    const renderSuccess = () => (
         <div className="flex flex-col items-center justify-center text-center p-8 min-h-[300px]">
            <CheckCircleIcon className="w-16 h-16 text-green-400" />
            <p className="mt-4 font-bold text-lg text-green-400">Transfer Successful</p>
            <p className="text-sm text-white/70">
                {parseFloat(transferDetails?.amount || '0').toLocaleString('en-US', { style: 'currency', currency: transferDetails?.currency || 'USD' })} has been sent to {transferDetails?.beneficiaryName}.
            </p>
            <p className="text-xs text-white/50 mt-2">Transaction ID: TX-{(Math.random() * 1e12).toString(36).toUpperCase()}</p>
            <button onClick={resetFlow} className="mt-8 w-full max-w-xs bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity">
                Make Another Transfer
            </button>
        </div>
    );

    const renderContent = () => {
        switch (step) {
            case 'form': return renderForm();
            case 'confirm': return renderConfirm();
            case 'authenticating': return renderAuthenticating();
            case 'success': return renderSuccess();
            default: return renderForm();
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-4xl font-display text-white">Intelligent Transfers</h2>
            {step === 'form' && <p className="text-white/70 max-w-2xl">
                Execute seamless payments with our dual-logic system. All transfers require balance validation and biometric authorization.
            </p>}
             
            {step === 'form' && (
                <Card>
                    <h3 className="text-lg font-bold font-display text-[#D4AF37] mb-4">Transaction Limits</h3>
                    <div className="space-y-4">
                        <LimitIndicator title="Daily Limit" used={dailyUsage} limit={DAILY_LIMIT} isLoading={isLoadingLimits} />
                        <LimitIndicator title="Monthly Limit" used={monthlyUsage} limit={MONTHLY_LIMIT} isLoading={isLoadingLimits} />
                    </div>
                </Card>
            )}

            <Card>
               {renderContent()}
            </Card>
        </div>
    );
};

// Reusable components
const InputField: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string; type?: string; required?: boolean; }> = 
    ({ label, name, value, onChange, placeholder, type = 'text', required = false }) => (
    <div>
        <label className="block text-sm font-medium text-white/70 mb-1">{label}</label>
        <input 
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className="w-full bg-black/30 border border-white/20 rounded-lg p-3 text-white focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all"
        />
    </div>
);

const selectStyles = `w-full bg-black/30 border border-white/20 rounded-lg p-3 text-white focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37] outline-none transition-all appearance-none bg-no-repeat bg-right-4`;
const selectIcon = `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23D4AF37' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`;

const CurrencySelector: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; }> = 
    ({ label, name, value, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-white/70 mb-1">{label}</label>
        <select name={name} value={value} onChange={onChange} className={selectStyles} style={{backgroundImage: selectIcon}}>
            <option value="USD">USD</option>
            <option value="MXN">MXN</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
        </select>
    </div>
);

const CasinoSelector: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; }> = 
    ({ label, name, value, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-white/70 mb-1">{label}</label>
        <select name={name} value={value} onChange={onChange} className={selectStyles} style={{backgroundImage: selectIcon}} required>
            <option value="">Select a destination...</option>
            <option value="Royal Gold Casino">Royal Gold Casino</option>
            <option value="Vegas Palace Online">Vegas Palace Online</option>
            <option value="Golden Dragon Gaming">Golden Dragon Gaming</option>
        </select>
    </div>
);

export default TransfersView;
