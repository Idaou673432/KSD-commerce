
import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import Modal from '../components/Modal';
import { Produit } from '../types';
import { predictStockNeeds } from '../services/geminiService';

const Inventory: React.FC = () => {
  const { produits, addProduit, updateProduit, deleteProduit } = useShop();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<Produit | null>(null);
  const [formData, setFormData] = useState<Omit<Produit, 'id'>>({
    nom: '',
    prixAchat: 0,
    prixVente: 0,
    stockActuel: 0,
    stockMin: 5,
    categorie: 'Général',
    unite: 'unité'
  });

  const handleOpenModal = (product?: Produit) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product });
    } else {
      setEditingProduct(null);
      setFormData({
        nom: '',
        prixAchat: 0,
        prixVente: 0,
        stockActuel: 0,
        stockMin: 5,
        categorie: 'Général',
        unite: 'unité'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduit(editingProduct.id, formData);
    } else {
      addProduit(formData);
    }
    setIsModalOpen(false);
  };

  const handlePredict = async () => {
    setIsPredicting(true);
    try {
      const history = JSON.stringify(produits.map(p => ({ id: p.id, nom: p.nom, stock: p.stockActuel, min: p.stockMin })));
      const result = await predictStockNeeds(history);
      setPredictions(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Inventaire & Stock</h2>
          <p className="text-slate-500 text-sm font-medium">Gérez vos produits et anticipez les ruptures avec l'IA.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handlePredict}
            disabled={isPredicting}
            className="px-6 py-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 rounded-xl text-xs font-black uppercase tracking-widest border border-blue-500/20 transition-all flex items-center gap-2"
          >
            {isPredicting ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-brain"></i>}
            {isPredicting ? 'Analyse...' : 'Prédire Besoins'}
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center gap-2"
          >
            <i className="fas fa-plus"></i>
            Nouveau Produit
          </button>
        </div>
      </div>

      {/* Predictions Section */}
      {predictions.length > 0 && (
        <div className="glass-card p-6 rounded-2xl border-blue-500/30 bg-blue-500/5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest">Recommandations de Réapprovisionnement IA</h3>
            <button onClick={() => setPredictions([])} className="text-slate-500 hover:text-black"><i className="fas fa-times"></i></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictions.map((pred, i) => (
              <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-sm font-bold text-black mb-1">{pred.nom}</p>
                <div className="flex justify-between text-[10px] mb-2">
                  <span className="text-slate-500">Rupture estimée :</span>
                  <span className="text-red-600 font-bold">{pred.dateRuptureEstimee}</span>
                </div>
                <div className="flex justify-between text-[10px] mb-3">
                  <span className="text-slate-500">Quantité suggérée :</span>
                  <span className="text-blue-600 font-bold">+{pred.quantiteSuggeree}</span>
                </div>
                <button className="w-full py-2 bg-blue-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">
                  Commander Maintenant
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Produit</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Stock</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Prix Vente</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {produits.map((produit) => (
                <tr key={produit.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                        <i className="fas fa-image"></i>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-black">{produit.nom}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{produit.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex flex-col">
                      <span className={`text-sm font-black ${produit.stockActuel <= produit.stockMin ? 'text-red-600' : 'text-blue-600'}`}>
                        {produit.stockActuel}
                      </span>
                      <span className="text-[9px] text-slate-500 uppercase font-bold">Min: {produit.stockMin}</span>
                    </div>
                  </td>
                  <td className="p-6 text-sm font-bold text-black">
                    {produit.prixVente.toLocaleString()} FCFA
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenModal(produit)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-400 hover:text-black transition-colors"
                      >
                        <i className="fas fa-edit text-xs"></i>
                      </button>
                      <button 
                        onClick={() => deleteProduit(produit.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-red-500/50 hover:text-red-600 transition-colors"
                      >
                        <i className="fas fa-trash text-xs"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingProduct ? "Modifier Produit" : "Ajouter un Produit"}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nom du Produit</label>
              <input 
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.nom} 
                onChange={e => setFormData({...formData, nom: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Prix Achat (FCFA)</label>
              <input 
                type="number"
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.prixAchat} 
                onChange={e => setFormData({...formData, prixAchat: Number(e.target.value)})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Prix Vente (FCFA)</label>
              <input 
                type="number"
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.prixVente} 
                onChange={e => setFormData({...formData, prixVente: Number(e.target.value)})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Stock Actuel</label>
              <input 
                type="number"
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.stockActuel} 
                onChange={e => setFormData({...formData, stockActuel: Number(e.target.value)})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Stock Minimum</label>
              <input 
                type="number"
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.stockMin} 
                onChange={e => setFormData({...formData, stockMin: Number(e.target.value)})} 
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-white transition-all">
            {editingProduct ? 'Mettre à jour' : 'Ajouter au Stock'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Inventory;
