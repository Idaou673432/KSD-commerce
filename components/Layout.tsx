
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import Modal from './Modal';
import { playAlertSound } from '../utils/audio';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { currentAdmin, updatePersonnel, appName, setAppName, appPassword, setAppPassword, produits, clients, debts, personnel, factures } = useShop();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [tempAdminData, setTempAdminData] = useState({ nom: currentAdmin.nom });
  const [tempAppName, setTempAppName] = useState(appName);
  const [tempAppPassword, setTempAppPassword] = useState(appPassword);
  
  const [lowStockAlerts, setLowStockAlerts] = useState<string[]>([]);
  const lastStockRef = useRef<Record<string, number>>({});

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  useEffect(() => {
    const criticalProducts = produits.filter(p => p.stockActuel <= p.stockMin);
    const criticalIds = criticalProducts.map(p => p.id);
    
    // Check if any NEW product entered critical state
    let hasNewAlert = false;
    criticalProducts.forEach(p => {
      const lastStock = lastStockRef.current[p.id];
      if (lastStock !== undefined && lastStock > p.stockMin && p.stockActuel <= p.stockMin) {
        hasNewAlert = true;
      }
      lastStockRef.current[p.id] = p.stockActuel;
    });

    if (hasNewAlert) {
      playAlertSound();
    }

    setLowStockAlerts(criticalProducts.map(p => p.nom));
  }, [produits]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  const navItems = [
    { path: '/', icon: 'fa-th-large', label: 'Dashboard' },
    { path: '/purchases', icon: 'fa-file-invoice-dollar', label: 'Facturation & Dettes' },
    { path: '/inventory', icon: 'fa-boxes', label: 'Stock & Inventaire' },
    { path: '/debts', icon: 'fa-hand-holding-usd', label: 'Gestion Dettes' },
    { path: '/finance', icon: 'fa-wallet', label: 'Finance & Marges' },
    { path: '/scanner', icon: 'fa-expand', label: 'Scan Factures' },
  ];

  if (currentAdmin.role === 'Admin') {
    navItems.push({ path: '/personnel', icon: 'fa-id-badge', label: 'Équipe' });
  }

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updatePersonnel(currentAdmin.id, { nom: tempAdminData.nom });
    if (currentAdmin.role === 'Admin') {
      setAppName(tempAppName);
      setAppPassword(tempAppPassword);
    }
    setIsProfileModalOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.search-container')) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const query = searchQuery.toLowerCase();
      const results: any[] = [];

      // Search Products
      const filteredProducts = (produits || []).filter((p: any) => 
        p.nom.toLowerCase().includes(query) || p.categorie.toLowerCase().includes(query)
      ).map((p: any) => ({ ...p, type: 'Produit', icon: 'fa-box', link: '/inventory' }));
      results.push(...filteredProducts);

      // Search Clients
      const filteredClients = (clients || []).filter((c: any) => 
        c.nom.toLowerCase().includes(query) || c.telephone.includes(query)
      ).map((c: any) => ({ ...c, type: 'Client', icon: 'fa-user', link: '/debts' }));
      results.push(...filteredClients);

      // Search Debts
      const filteredDebts = (debts || []).filter((d: any) => {
        const client = clients.find(c => c.id === d.clientId);
        return client?.nom.toLowerCase().includes(query) || d.notes?.toLowerCase().includes(query);
      }).map((d: any) => ({ ...d, type: 'Dette', icon: 'fa-hand-holding-usd', link: '/debts' }));
      results.push(...filteredDebts);

      // Search Personnel
      const filteredPersonnel = (personnel || []).filter((p: any) => 
        p.nom.toLowerCase().includes(query) || p.role.toLowerCase().includes(query)
      ).map((p: any) => ({ ...p, type: 'Personnel', icon: 'fa-id-badge', link: '/personnel' }));
      results.push(...filteredPersonnel);

      // Search Factures
      const filteredFactures = (factures || []).filter((f: any) => 
        f.fournisseur.toLowerCase().includes(query) || f.numeroFacture.toLowerCase().includes(query)
      ).map((f: any) => ({ ...f, nom: `Facture ${f.numeroFacture} - ${f.fournisseur}`, type: 'Facture', icon: 'fa-file-invoice-dollar', link: '/purchases' }));
      results.push(...filteredFactures);

      setSearchResults(results.slice(0, 8));
      setIsSearchOpen(true);
    } else {
      setSearchResults([]);
      setIsSearchOpen(false);
    }
  }, [searchQuery, produits, clients, debts, personnel, factures]);

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-slate-200 hidden md:flex flex-col">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 border border-blue-400/20">
              <span className="text-white font-black text-xl tracking-tighter">KSD</span>
            </div>
            <h1 className="text-xl font-black tracking-tighter text-black">
              {appName}
            </h1>
          </div>
          <div className="mt-3 flex items-center space-x-2">
            <div className="flex -space-x-1">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-emerald-500/80 font-bold">Système Actif</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 p-3.5 rounded-xl transition-all duration-300 ${
                location.pathname === item.path
                  ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.05)]'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <i className={`fas ${item.icon} w-5 text-center text-sm`}></i>
              <span className="font-semibold text-xs uppercase tracking-wider">{item.label}</span>
            </Link>
          ))}
        </nav>
        
        <div 
          onClick={() => {
            setTempAdminData({ nom: currentAdmin.nom });
            setTempAppName(appName);
            setTempAppPassword(appPassword);
            setIsProfileModalOpen(true);
          }}
          className="p-6 border-t border-slate-200 cursor-pointer hover:bg-slate-100 transition-all group"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center font-bold text-white shadow-lg group-hover:scale-105 transition-transform">
              {currentAdmin.nom.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-black truncate">{currentAdmin.nom}</p>
              <p className="text-[9px] text-blue-600 uppercase font-black tracking-widest">{currentAdmin.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative custom-scrollbar">
        <header className="sticky top-0 z-30 flex items-center justify-between px-10 py-5 glass border-b border-slate-200">
          <div className="flex items-center space-x-6">
             <div className="md:hidden flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <span className="text-white font-black text-sm tracking-tighter">KSD</span>
                </div>
                <span className="text-lg font-black text-black">{appName}</span>
             </div>
             <div className="hidden md:block">
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Session Active</p>
                <p className="text-sm font-medium text-black">
                  Bienvenue, <span className="text-blue-600 font-bold">{currentAdmin.nom}</span>
                </p>
             </div>
          </div>
          <div className="flex items-center space-x-6">
            {lowStockAlerts.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-xl animate-pulse">
                <i className="fas fa-exclamation-triangle text-red-500 text-xs"></i>
                <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">
                  {lowStockAlerts.length} Rupture(s)
                </span>
              </div>
            )}
            {deferredPrompt && (
              <button 
                onClick={handleInstallClick}
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20"
              >
                <i className="fas fa-download"></i>
                Installer Logiciel
              </button>
            )}
            <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200">
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-slate-500 uppercase font-black">Santé Boutique</span>
                <span className="text-xs font-bold text-blue-600">OPTIMAL</span>
              </div>
              <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="w-4/5 h-full bg-blue-500"></div>
              </div>
            </div>
            <div className="relative search-container">
              <div className="flex items-center bg-slate-100 rounded-xl border border-slate-200 px-3 py-1.5 group focus-within:border-blue-500/50 transition-all">
                <i className="fas fa-search text-slate-400 text-xs mr-2"></i>
                <input 
                  type="text" 
                  placeholder="Rechercher partout..." 
                  className="bg-transparent border-none outline-none text-xs text-black w-32 md:w-48 placeholder:text-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.length > 1 && setIsSearchOpen(true)}
                />
              </div>

              {isSearchOpen && searchResults.length > 0 && (
                <div className="absolute right-0 mt-2 w-72 glass rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-2 max-h-96 overflow-y-auto custom-scrollbar">
                    {searchResults.map((result, idx) => (
                      <Link
                        key={`${result.type}-${result.id}-${idx}`}
                        to={result.link}
                        onClick={() => {
                          setSearchQuery('');
                          setIsSearchOpen(false);
                        }}
                        className="flex items-center gap-3 p-3 hover:bg-slate-100 rounded-xl transition-all group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <i className={`fas ${result.icon} text-xs`}></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-black truncate">{result.nom || result.notes || 'Sans nom'}</p>
                          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{result.type}</p>
                        </div>
                        <i className="fas fa-chevron-right text-[10px] text-slate-300 group-hover:text-blue-500 transition-all"></i>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {isSearchOpen && searchResults.length === 0 && searchQuery.length > 1 && (
                <div className="absolute right-0 mt-2 w-72 glass rounded-2xl border border-white/10 shadow-2xl z-50 p-6 text-center">
                  <i className="fas fa-search text-gray-700 text-2xl mb-3 block"></i>
                  <p className="text-xs text-gray-500 font-medium">Aucun résultat trouvé pour "{searchQuery}"</p>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Modal Profile Admin */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} title="Profil Utilisateur">
        <form onSubmit={handleUpdateProfile} className="space-y-8">
          <div className="flex justify-center">
             <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-4xl font-black text-white shadow-2xl">
               {currentAdmin.nom.split(' ').map(n => n[0]).join('')}
             </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Nom Complet</label>
            <input 
              required 
              className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black transition-all" 
              value={tempAdminData.nom} 
              onChange={e => setTempAdminData({nom: e.target.value})} 
            />
          </div>
          {currentAdmin.role === 'Admin' && (
            <>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Nom de l'Application</label>
                <input 
                  required 
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black transition-all" 
                  value={tempAppName} 
                  onChange={e => setTempAppName(e.target.value)} 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Mot de Passe Système</label>
                <input 
                  type="password"
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black transition-all" 
                  value={tempAppPassword} 
                  onChange={e => setTempAppPassword(e.target.value)} 
                  placeholder="Laisser vide pour aucun"
                />
              </div>
            </>
          )}
          <div className="bg-blue-500/5 border border-blue-500/10 p-5 rounded-xl">
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mb-2">Accès Système</p>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Votre compte {currentAdmin.role} possède les droits d'accès complets aux modules d'IA, aux données financières et à la gestion du personnel.
            </p>
            <button 
              type="button"
              onClick={() => playAlertSound()}
              className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-black transition-all"
            >
              <i className="fas fa-volume-up mr-2"></i> Tester l'alerte sonore
            </button>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-500/20 transition-all">
            Sauvegarder les modifications
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Layout;
