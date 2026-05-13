
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import OCRScanner from './pages/OCRScanner';
import Finance from './pages/Finance';
import Personnel from './pages/Personnel';
import Debts from './pages/Debts';
import Purchases from './pages/Purchases';
import { ShopProvider, useShop } from './context/ShopContext';

const AppContent: React.FC = () => {
  const { isLoaded } = useShop();

  if (!isLoaded) {
    return (
      <div className="h-screen w-screen bg-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-black uppercase tracking-widest text-xs animate-pulse">Initialisation du Système...</p>
      </div>
    );
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/scanner" element={<OCRScanner />} />
          <Route path="/personnel" element={<Personnel />} />
          <Route path="/debts" element={<Debts />} />
          <Route path="/purchases" element={<Purchases />} />
        </Routes>
      </Layout>
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <ShopProvider>
      <AppContent />
    </ShopProvider>
  );
};

export default App;
