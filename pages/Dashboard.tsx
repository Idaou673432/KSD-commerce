
import React from 'react';
import { useShop } from '../context/ShopContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const { produits, ventes, clients } = useShop();

  const totalSalesToday = ventes
    .filter(v => v.date === new Date().toISOString().split('T')[0])
    .reduce((sum, v) => sum + v.total, 0);

  const stats = [
    { label: 'Ventes du Jour', value: `${totalSalesToday.toLocaleString()} FCFA`, icon: 'fa-shopping-cart', color: 'text-blue-600', trend: 'Nouveau' },
    { label: 'Produits en Stock', value: produits.length, icon: 'fa-box', color: 'text-blue-500', trend: 'Stable' },
    { label: 'Clients Actifs', value: clients.length, icon: 'fa-users', color: 'text-blue-700', trend: 'Total' },
    { label: 'Marge Moyenne', value: '0%', icon: 'fa-percentage', color: 'text-orange-600', trend: 'N/A' },
  ];

  const chartData = ventes.length > 0 ? [
    // Real data would be aggregated here
    { name: 'Aujourd\'hui', sales: totalSalesToday },
  ] : [];

  const lowStockProducts = produits.filter(p => p.stockActuel <= p.stockMin);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black">VUE D'ENSEMBLE</h2>
          <p className="text-slate-500 text-sm font-medium">Analyse en temps réel de votre boutique augmentée.</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-slate-100 rounded-xl border border-slate-200 flex items-center gap-2">
            <i className="fas fa-calendar text-blue-600 text-xs"></i>
            <span className="text-xs font-bold text-slate-600">Aujourd'hui, 22 Fév 2026</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <i className={`fas ${stat.icon} text-4xl`}></i>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
            <div className="flex items-end gap-3">
              <h3 className="text-2xl font-black text-black">{stat.value}</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 ${stat.trend.startsWith('+') ? 'text-blue-600' : 'text-slate-500'}`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass-card p-8 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-sm font-black text-black uppercase tracking-widest">Performance des Ventes</h4>
            <select className="bg-slate-100 border border-slate-200 rounded-lg px-3 py-1 text-[10px] font-bold text-slate-600 outline-none">
              <option>7 derniers jours</option>
              <option>30 derniers jours</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#00000010" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}}
                />
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px'}}
                  itemStyle={{color: '#2563eb'}}
                />
                <Area type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Alerts / Low Stock */}
        <div className="glass-card p-8 rounded-3xl flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <i className="fas fa-robot text-blue-600"></i>
            <h4 className="text-sm font-black text-black uppercase tracking-widest">Alertes IA Stock</h4>
          </div>
          
          <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map(product => (
                <div key={product.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 hover:border-blue-500/30 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-black">{product.nom}</span>
                    <span className="text-[9px] font-black px-2 py-0.5 bg-red-500/10 text-red-600 rounded-full uppercase">Critique</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500">Stock Actuel</span>
                      <span className="text-sm font-black text-blue-600">{product.stockActuel} {product.unite}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500">Rupture estimée</span>
                      <span className="text-[10px] font-bold text-black block">Sous 48h</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
                <i className="fas fa-check-circle text-3xl text-blue-600 mb-2"></i>
                <p className="text-xs font-medium text-slate-500">Tout est sous contrôle.<br/>Aucune rupture prévue.</p>
              </div>
            )}
          </div>

          <button className="mt-6 w-full py-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-600/20 transition-all">
            Générer Rapport IA Complet
          </button>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="glass-card p-8 rounded-3xl">
        <h4 className="text-sm font-black text-black uppercase tracking-widest mb-8">Ventes Récentes</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">ID Vente</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Date</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Client</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Total</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Paiement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventes.map((vente) => (
                <tr key={vente.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="py-4 text-xs font-mono text-blue-600">{vente.id}</td>
                  <td className="py-4 text-xs text-slate-500">{vente.date}</td>
                  <td className="py-4 text-xs font-bold text-black">
                    {vente.clientNom || clients.find(c => c.id === vente.clientId)?.nom || 'Client Anonyme'}
                  </td>
                  <td className="py-4 text-xs font-black text-black">{vente.total.toLocaleString()} FCFA</td>
                  <td className="py-4">
                    <span className="text-[9px] font-black px-2 py-1 bg-slate-100 text-slate-600 rounded-lg uppercase">
                      {vente.methodePaiement}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
