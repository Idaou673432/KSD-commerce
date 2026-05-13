
import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { analyzePricing } from '../services/geminiService';
import { PricingAnalysis } from '../types';

const PricePredictor: React.FC = () => {
  const { produits } = useShop();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState<PricingAnalysis[]>([]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const data = JSON.stringify(produits.map(p => ({ id: p.id, nom: p.nom, prix: p.prixVente, achat: p.prixAchat })));
      const result = await analyzePricing(data);
      setSuggestions(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Optimisation des Prix</h2>
          <p className="text-slate-500 text-sm font-medium">L'IA analyse vos marges et suggère les prix optimaux pour maximiser le profit.</p>
        </div>
        <button 
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="px-8 py-4 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center gap-3"
        >
          {isAnalyzing ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-chart-line"></i>}
          {isAnalyzing ? 'Analyse du Marché...' : 'Lancer l\'Optimisation IA'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Current Prices List */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Prix Actuels</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
            {produits.map(p => (
              <div key={p.id} className="glass-card p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-black">{p.nom}</p>
                  <p className="text-[10px] text-slate-500">Marge: {(((p.prixVente - p.prixAchat) / p.prixVente) * 100).toFixed(0)}%</p>
                </div>
                <span className="text-xs font-black text-blue-600">{p.prixVente.toLocaleString()} FCFA</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Suggestions */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest px-2">Suggestions d'Optimisation</h3>
          
          {suggestions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {suggestions.map((s, i) => (
                <div key={i} className="glass-card p-6 rounded-3xl border-blue-500/20 bg-blue-500/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <i className="fas fa-lightbulb text-4xl text-blue-600"></i>
                  </div>
                  
                  <p className="text-sm font-black text-black mb-4">{s.nom}</p>
                  
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-slate-500 uppercase font-black">Actuel</span>
                      <span className="text-sm font-bold text-slate-400 line-through">{s.prixActuel.toLocaleString()}</span>
                    </div>
                    <i className="fas fa-arrow-right text-blue-600 text-xs"></i>
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] text-blue-600 uppercase font-black">Suggéré</span>
                      <span className="text-lg font-black text-black">{s.prixSuggere.toLocaleString()} FCFA</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 bg-slate-100 rounded-xl border border-slate-200">
                      <p className="text-[9px] text-blue-600 font-black uppercase mb-1">Raison IA</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{s.raison}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                      <span className="text-[9px] text-emerald-600 font-black uppercase">Impact Profit</span>
                      <span className="text-xs font-black text-emerald-600">{s.impactEstime}</span>
                    </div>
                  </div>

                  <button className="mt-6 w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all">
                    Appliquer ce Prix
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-12 flex flex-col items-center justify-center text-center opacity-30 min-h-[400px]">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <i className="fas fa-brain text-3xl text-slate-400"></i>
              </div>
              <h4 className="text-lg font-black text-black uppercase mb-2">Aucune Analyse Active</h4>
              <p className="text-sm text-slate-500 max-w-xs">Lancez l'analyse IA pour découvrir comment optimiser vos marges bénéficiaires.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PricePredictor;
