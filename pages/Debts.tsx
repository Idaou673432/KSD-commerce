
import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import Modal from '../components/Modal';
import { Dette } from '../types';

const Debts: React.FC = () => {
  const { debts, clients, addDebt, updateDebt, deleteDebt } = useShop();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Dette | null>(null);
  const [selectedDebtForPayment, setSelectedDebtForPayment] = useState<Dette | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  
  const [formData, setFormData] = useState<Omit<Dette, 'id'>>({
    clientId: '',
    clientNom: '',
    montantTotal: 0,
    montantPaye: 0,
    montantRestant: 0,
    dateCreation: new Date().toISOString().split('T')[0],
    dateEcheance: '',
    statut: 'En attente',
    notes: ''
  });

  const handleOpenModal = (debt?: Dette) => {
    if (debt) {
      setEditingDebt(debt);
      setFormData({ ...debt });
    } else {
      setEditingDebt(null);
      setFormData({
        clientId: '',
        clientNom: '',
        montantTotal: 0,
        montantPaye: 0,
        montantRestant: 0,
        dateCreation: new Date().toISOString().split('T')[0],
        dateEcheance: '',
        statut: 'En attente',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenPaymentModal = (debt: Dette) => {
    setSelectedDebtForPayment(debt);
    setPaymentAmount(0);
    setIsPaymentModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === formData.clientId);
    const dataWithNom = { 
      ...formData, 
      clientNom: client ? client.nom : 'Client Inconnu',
      montantRestant: formData.montantTotal - formData.montantPaye
    };
    
    if (editingDebt) {
      updateDebt(editingDebt.id, dataWithNom);
    } else {
      addDebt(dataWithNom);
    }
    setIsModalOpen(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDebtForPayment) {
      const newPaye = selectedDebtForPayment.montantPaye + paymentAmount;
      updateDebt(selectedDebtForPayment.id, { 
        montantPaye: newPaye,
        dateDernierPaiement: new Date().toISOString().split('T')[0]
      });
      setIsPaymentModalOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Gestion des Dettes</h2>
          <p className="text-slate-500 text-sm font-medium">Suivez les créances clients et gérez les recouvrements.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center gap-2"
        >
          <i className="fas fa-plus-circle"></i>
          Nouvelle Dette
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl border-blue-500/20 bg-blue-500/5">
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Total Dettes Restantes</p>
            <h3 className="text-2xl font-black text-black">
              {debts.reduce((sum, d) => sum + d.montantRestant, 0).toLocaleString()} FCFA
            </h3>
          </div>
          <div className="glass-card p-6 rounded-2xl border-red-500/20 bg-red-500/5">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Dettes En Retard</p>
            <h3 className="text-2xl font-black text-black">
              {debts.filter(d => d.statut !== 'Payée' && new Date(d.dateEcheance) < new Date()).length} Dossiers
            </h3>
          </div>
          <div className="glass-card p-6 rounded-2xl border-emerald-500/20 bg-emerald-500/5">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Total Déjà Payé</p>
            <h3 className="text-2xl font-black text-black">
              {debts.reduce((sum, d) => sum + d.montantPaye, 0).toLocaleString()} FCFA
            </h3>
          </div>
        </div>

        {/* Paiement Rapide Section */}
        <div className="glass-card p-6 rounded-2xl border-emerald-500/30 bg-emerald-500/5 flex flex-col">
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3">Paiement Rapide</p>
          <div className="space-y-3">
            <select 
              className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-[10px] font-bold text-black outline-none focus:ring-1 focus:ring-emerald-500"
              onChange={(e) => {
                const debt = debts.find(d => d.id === e.target.value);
                if (debt) handleOpenPaymentModal(debt);
              }}
              value=""
            >
              <option value="" className="bg-white">Sélectionner un client...</option>
              {debts.filter(d => d.statut !== 'Payée').map(d => (
                <option key={d.id} value={d.id} className="bg-white">
                  {d.clientNom} ({d.montantRestant.toLocaleString()} FCFA)
                </option>
              ))}
            </select>
            <p className="text-[9px] text-slate-500 italic text-center">Enregistrez un remboursement en un clic.</p>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Client</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Montant Total</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Payé</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Restant</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Statut</th>
                <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {debts.map((debt) => (
                <tr key={debt.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="p-6">
                    <p className="text-sm font-bold text-black">{debt.clientNom}</p>
                    <p className="text-[10px] text-slate-500">Échéance: {debt.dateEcheance}</p>
                  </td>
                  <td className="p-6">
                    <span className="text-sm font-black text-black">{debt.montantTotal.toLocaleString()} FCFA</span>
                  </td>
                  <td className="p-6">
                    <span className="text-sm font-bold text-emerald-600">{debt.montantPaye.toLocaleString()} FCFA</span>
                  </td>
                  <td className="p-6">
                    <span className={`text-sm font-black ${debt.montantRestant > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                      {debt.montantRestant.toLocaleString()} FCFA
                    </span>
                  </td>
                  <td className="p-6">
                    <span className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase ${
                      debt.statut === 'Payée' ? 'bg-emerald-500/20 text-emerald-600' : 
                      debt.statut === 'Partiel' ? 'bg-orange-500/20 text-orange-600' : 
                      'bg-blue-500/20 text-blue-600'
                    }`}>
                      {debt.statut}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {debt.statut !== 'Payée' && (
                        <button 
                          onClick={() => handleOpenPaymentModal(debt)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all"
                          title="Enregistrer un paiement"
                        >
                          <i className="fas fa-hand-holding-usd text-xs"></i>
                        </button>
                      )}
                      <button 
                        onClick={() => handleOpenModal(debt)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:text-black transition-colors"
                      >
                        <i className="fas fa-edit text-xs"></i>
                      </button>
                      <button 
                        onClick={() => deleteDebt(debt.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-red-500/50 hover:text-red-500 transition-colors"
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

      {/* Modal Nouvelle/Modifier Dette */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingDebt ? "Modifier Dette" : "Nouvelle Dette"}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Client</label>
              <select 
                required
                disabled={!!editingDebt}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black disabled:opacity-50"
                value={formData.clientId}
                onChange={e => setFormData({...formData, clientId: e.target.value})}
              >
                <option value="">Sélectionner un client</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.nom}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Montant Total (FCFA)</label>
                <input 
                  type="number"
                  required 
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                  value={formData.montantTotal} 
                  onChange={e => setFormData({...formData, montantTotal: Number(e.target.value)})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Échéance</label>
                <input 
                  type="date"
                  required 
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                  value={formData.dateEcheance} 
                  onChange={e => setFormData({...formData, dateEcheance: e.target.value})} 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Notes</label>
              <textarea 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black h-24 resize-none" 
                value={formData.notes} 
                onChange={e => setFormData({...formData, notes: e.target.value})} 
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-white transition-all">
            {editingDebt ? 'Mettre à jour' : 'Enregistrer la Dette'}
          </button>
        </form>
      </Modal>

      {/* Modal Enregistrer Paiement */}
      <Modal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        title="Enregistrer un Paiement"
      >
        <form onSubmit={handlePaymentSubmit} className="space-y-6">
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl mb-4">
            <p className="text-[10px] font-black text-blue-600 uppercase mb-1">Dette de {selectedDebtForPayment?.clientNom}</p>
            <p className="text-sm font-bold text-black">Reste à payer: {selectedDebtForPayment?.montantRestant.toLocaleString()} FCFA</p>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Montant du Paiement (FCFA)</label>
            <input 
              type="number"
              required 
              autoFocus
              max={selectedDebtForPayment?.montantRestant}
              className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
              value={paymentAmount} 
              onChange={e => setPaymentAmount(Number(e.target.value))} 
            />
          </div>
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-white transition-all">
            Confirmer le Paiement
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Debts;
