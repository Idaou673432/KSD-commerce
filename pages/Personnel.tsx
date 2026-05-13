
import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import Modal from '../components/Modal';
import { Personnel as PersonnelType } from '../types';

const Personnel: React.FC = () => {
  const { personnel, currentAdmin, addPersonnel, updatePersonnel, deletePersonnel } = useShop();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<PersonnelType | null>(null);
  const [formData, setFormData] = useState<Omit<PersonnelType, 'id'>>({
    nom: '',
    role: 'Vendeur',
    ventesMois: 0,
    statut: 'Hors ligne'
  });

  const handleOpenModal = (member?: PersonnelType) => {
    if (member) {
      setEditingMember(member);
      setFormData({ ...member });
    } else {
      setEditingMember(null);
      setFormData({
        nom: '',
        role: 'Vendeur',
        ventesMois: 0,
        statut: 'Hors ligne'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      updatePersonnel(editingMember.id, formData);
    } else {
      addPersonnel(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Gestion d'Équipe</h2>
          <p className="text-slate-500 text-sm font-medium">Supervisez les performances et les accès de votre personnel.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center gap-2"
        >
          <i className="fas fa-user-plus"></i>
          Ajouter un Membre
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {personnel.map((member) => (
          <div key={member.id} className="glass-card p-6 rounded-3xl border border-slate-200 relative group">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-xl font-black text-white shadow-lg">
                  {member.nom.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-sm font-black text-black uppercase">{member.nom}</h3>
                  <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">{member.role}</p>
                </div>
              </div>
              <div className={`w-2 h-2 rounded-full ${member.statut === 'En ligne' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-end">
                <span className="text-[10px] text-slate-500 uppercase font-black">Ventes du Mois</span>
                <span className="text-sm font-black text-black">{member.ventesMois.toLocaleString()} FCFA</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500" 
                  style={{ width: `${Math.min((member.ventesMois / 5000000) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-slate-200">
              <button 
                onClick={() => handleOpenModal(member)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-black transition-all"
              >
                Modifier
              </button>
              {member.id !== currentAdmin.id && (
                <button 
                  onClick={() => deletePersonnel(member.id)}
                  className="w-10 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all"
                >
                  <i className="fas fa-trash-alt text-xs"></i>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingMember ? "Modifier Membre" : "Nouveau Membre"}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nom Complet</label>
              <input 
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.nom} 
                onChange={e => setFormData({...formData, nom: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Rôle</label>
              <select 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value as any})}
              >
                <option value="Vendeur">Vendeur</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ventes du Mois (FCFA)</label>
              <input 
                type="number"
                required 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                value={formData.ventesMois} 
                onChange={e => setFormData({...formData, ventesMois: Number(e.target.value)})} 
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-white transition-all">
            {editingMember ? 'Mettre à jour' : 'Enregistrer le Membre'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Personnel;
