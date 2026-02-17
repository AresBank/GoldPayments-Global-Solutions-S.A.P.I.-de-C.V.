
import React, { useState } from 'react';
import Card from './Card';
import { FingerPrintIcon, DocumentTextIcon } from './Icons';

const SecurityView: React.FC = () => {
    const [authStatus, setAuthStatus] = useState<'idle' | 'authenticating' | 'success'>('idle');
    const [showDocument, setShowDocument] = useState(false);

    const handleAuth = () => {
        setAuthStatus('authenticating');
        setShowDocument(false);
        setTimeout(() => {
            setAuthStatus('success');
            setShowDocument(true);
             setTimeout(() => {
                setAuthStatus('idle');
            }, 2000);
        }, 2500);
    };

    const legalInfo = [
        { label: 'Legal Name', value: 'GoldPayments Global Solutions, S.A.P.I. de C.V.' },
        { label: 'Fiscal ID (RFC)', value: 'GPA260216-G01' },
        { label: 'Constitution', value: 'Public Deed 88,942 (Notary 152, CDMX)' },
        { label: 'Incorporation Date', value: '16/02/2026' },
        { label: 'Headquarters', value: 'Paseo de la Reforma 296, Piso 24, CDMX' },
        { label: 'International Jurisdiction', value: 'Delaware, USA' },
        { label: 'Status', value: 'Active / Good Standing' },
    ];

    return (
        <div className="space-y-8">
            <h2 className="text-4xl font-display text-white">Security & Compliance</h2>
            <p className="text-white/70 max-w-2xl">
                Our commitment to security is absolute. Access sensitive corporate data through mandatory biometric verification, ensuring the highest level of protection.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <h3 className="text-lg font-bold font-display text-[#D4AF37] mb-4">Corporate Identity</h3>
                    <ul className="space-y-3">
                        {legalInfo.map(item => (
                            <li key={item.label} className="border-b border-white/10 pb-3 last:border-none">
                                <p className="text-xs text-white/50">{item.label}</p>
                                <p className="font-medium text-white">{item.value}</p>
                            </li>
                        ))}
                    </ul>
                </Card>
                <div className="space-y-8">
                    <Card>
                        <h3 className="text-lg font-bold font-display text-[#D4AF37] mb-4">Document Vault</h3>
                        <p className="text-white/70 mb-6">Access to sensitive documents like the Certificate of Incorporation requires biometric authentication.</p>
                        <button 
                            onClick={handleAuth}
                            disabled={authStatus === 'authenticating'}
                            className="w-full flex items-center justify-center bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-wait"
                        >
                            <FingerPrintIcon />
                            <span className="ml-2">
                                {authStatus === 'authenticating' ? 'Authenticating...' : 'View Certificate of Incorporation'}
                            </span>
                        </button>
                    </Card>
                    
                    {authStatus === 'authenticating' && (
                        <Card>
                            <div className="flex flex-col items-center justify-center text-center p-8">
                                <FingerPrintIcon className="w-16 h-16 text-[#D4AF37] animate-pulse" />
                                <p className="mt-4 font-bold">Biometric Scan in Progress</p>
                                <p className="text-sm text-white/70">Please authenticate using FaceID or Fingerprint.</p>
                            </div>
                        </Card>
                    )}

                    {showDocument && (
                        <Card>
                             <div className="flex flex-col items-center justify-center text-center p-8">
                                <DocumentTextIcon className="w-16 h-16 text-green-400" />
                                <p className="mt-4 font-bold text-green-400">Authentication Successful</p>
                                <p className="text-sm text-white/70">Displaying `cert_of_incorporation.pdf`</p>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SecurityView;
