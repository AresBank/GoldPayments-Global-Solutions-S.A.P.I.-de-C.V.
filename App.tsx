
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import WalletsView from './components/WalletsView';
import TransfersView from './components/TransfersView';
import CardsView from './components/CardsView';
import SecurityView from './components/SecurityView';
import QRView from './components/QRView';

export type ViewType = 'dashboard' | 'wallets' | 'transfers' | 'cards' | 'security' | 'qr';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'wallets':
        return <WalletsView />;
      case 'transfers':
        return <TransfersView />;
      case 'cards':
        return <CardsView />;
      case 'security':
        return <SecurityView />;
      case 'qr':
        return <QRView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050505] text-white font-sans">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-1 p-4 sm:p-6 md:p-10">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
