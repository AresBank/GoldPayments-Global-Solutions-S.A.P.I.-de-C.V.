
import React from 'react';
import type { ViewType } from '../App';
import { ChartBarIcon, CreditCardIcon, QrCodeIcon, ShieldCheckIcon, BanknotesIcon, ArrowsRightLeftIcon, CubeIcon } from './Icons';

interface SidebarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-colors duration-200 group ${
      isActive
        ? 'text-[#D4AF37] bg-black/30'
        : 'text-white/70 hover:text-white hover:bg-black/20'
    }`}
  >
    <span className={`transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}>{icon}</span>
    <span className="ml-4">{label}</span>
    <div className={`absolute left-0 w-1 h-full bg-[#D4AF37] transition-transform duration-300 ease-out ${isActive ? 'scale-y-100' : 'scale-y-0'} group-hover:scale-y-100`}></div>
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <ChartBarIcon /> },
    { id: 'wallets', label: 'Multi-Wallets', icon: <BanknotesIcon /> },
    { id: 'transfers', label: 'Intelligent Transfers', icon: <ArrowsRightLeftIcon /> },
    { id: 'cards', label: 'Card Management', icon: <CreditCardIcon /> },
    { id: 'qr', label: 'QR Payments', icon: <QrCodeIcon /> },
    { id: 'security', label: 'Security Module', icon: <ShieldCheckIcon /> },
  ];

  return (
    <div className="relative w-64 h-screen bg-black/20 border-r border-[#D4AF37]/20 flex flex-col">
      <div className="flex items-center justify-center h-24 border-b border-[#D4AF37]/20">
        <h1 className="text-2xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-yellow-200">
          GoldPayments
        </h1>
      </div>
      <nav className="flex-1 py-6 space-y-2">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={currentView === item.id}
            onClick={() => setCurrentView(item.id)}
          />
        ))}
      </nav>
      <div className="p-4 border-t border-[#D4AF37]/20 text-center text-xs text-white/50">
          <p>GoldPayments Global Solutions</p>
          <p>S.A.P.I. de C.V.</p>
      </div>
    </div>
  );
};

export default Sidebar;
