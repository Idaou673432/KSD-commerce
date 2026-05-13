
import React from 'react';
import { useShop } from '../context/ShopContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Finance: React.FC = () => {
  const { factures, ventes } = useShop();

  const cashFlowData = ventes.length > 0 || factures.length > 0 ? [
    { name: 'Actuel', in: ventes.reduce((s, v) => s + v.total, 0), out: factures.reduce((s, f) => s + f.montant, 0) },
  ] : [];

  const categoryData = [
    { name: 'Général', value: 100 },
  ];

  const COLORS = ['#2563eb', '#3b82f6', '#60a5fa'];

  const totalRevenue = ventes.reduce((sum, v) => sum + v.total, 0);
  const totalExpenses = factures.reduce((sum, f) => sum + f.montant, 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Finance & Trésorerie</h2>
        <p className="text-slate-500 text-sm font-medium">Visualisez la santé financière et les flux de votre boutique.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl border-blue-500/20 bg-blue-500/5">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Chiffre d'Affaires</p>
          <h3 className="text-2xl font-black text-black">{totalRevenue.toLocaleString()} FCFA</h3>
        </div>
        <div className="glass-card p-6 rounded-2xl border-red-500/20 bg-red-500/5">
          <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Dépenses Totales</p>
          <h3 className="text-2xl font-black text-black">{totalExpenses.toLocaleString()} FCFA</h3>
        </div>
        <div className="glass-card p-6 rounded-2xl border-emerald-500/20 bg-emerald-500/5">
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Bénéfice Net</p>
          <h3 className="text-2xl font-black text-black">{(totalRevenue - totalExpenses).toLocaleString()} FCFA</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cash Flow Chart */}
        <div className="glass-card p-8 rounded-3xl">
          <h4 className="text-sm font-black text-black uppercase tracking-widest mb-8">Flux de Trésorerie</h4>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#00000010" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px'}}
                  itemStyle={{fontSize: '10px'}}
                />
                <Bar dataKey="in" fill="#2563eb" radius={[4, 4, 0, 0]} name="Entrées" />
                <Bar dataKey="out" fill="#dc2626" radius={[4, 4, 0, 0]} name="Sorties" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="glass-card p-8 rounded-3xl">
          <h4 className="text-sm font-black text-black uppercase tracking-widest mb-8">Ventes par Catégorie</h4>
          <div className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px'}}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 ml-4">
              {categoryData.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i]}}></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">{c.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="glass-card p-8 rounded-3xl">
        <h4 className="text-sm font-black text-black uppercase tracking-widest mb-8">Factures Fournisseurs Récentes</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Facture</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Fournisseur</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Montant</th>
                <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {factures.map((f) => (
                <tr key={f.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="py-4 text-xs font-mono text-blue-600">{f.numero}</td>
                  <td className="py-4 text-xs font-bold text-black">{f.fournisseur}</td>
                  <td className="py-4 text-xs font-black text-black">{f.montant.toLocaleString()} FCFA</td>
                  <td className="py-4">
                    <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase ${
                      f.statut === 'Payée' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-orange-500/10 text-orange-600'
                    }`}>
                      {f.statut}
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

export default Finance;
