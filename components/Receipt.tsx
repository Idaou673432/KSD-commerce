
import React from 'react';
import { Vente, Client } from '../types';
import { useShop } from '../context/ShopContext';

interface ReceiptProps {
  vente: Vente;
  client?: Client;
}

const Receipt: React.FC<ReceiptProps> = ({ vente, client }) => {
  const { debts } = useShop();
  const montantHT = vente.total / 1.18;
  const tva = vente.total - montantHT;

  const clientName = client?.nom || vente.clientNom || '';
  const clientDebts = debts.filter(d => d.clientNom.toLowerCase() === clientName.toLowerCase() && d.statut !== 'Payée');
  const totalPreviousDebt = clientDebts.reduce((sum, d) => sum + d.montantRestant, 0);

  return (
    <div className="bg-white text-slate-900 p-8 rounded-lg shadow-xl max-w-2xl mx-auto print:shadow-none print:p-0" id="receipt-content">
      <div className="flex justify-between items-start border-b-2 border-slate-100 pb-8 mb-8">
        <div>
          <h1 className="text-3xl font-black text-blue-600 uppercase tracking-tighter">SMART RETAIL</h1>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Boutique Intelligente & Connectée</p>
          <div className="mt-4 text-sm text-slate-600">
            <p>Avenue Cheikh Anta Diop</p>
            <p>Dakar, Sénégal</p>
            <p>contact@smartretail.sn</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold uppercase">TICKET DE CAISSE</h2>
          <p className="text-sm font-medium text-slate-500 mt-1">Réf: {vente.id}</p>
          <p className="text-sm font-medium text-slate-500">Date: {vente.date}</p>
        </div>
      </div>

      <div className="mb-12">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Client</h3>
        {client ? (
          <div>
            <p className="font-bold text-lg">{client.nom}</p>
            <p className="text-sm text-slate-600">{client.telephone}</p>
            <p className="text-xs text-blue-600 font-bold uppercase">Points Fidélité: {client.pointsFidelite}</p>
          </div>
        ) : (
          <p className="font-bold text-lg">Client de passage</p>
        )}
      </div>

      <table className="w-full mb-12">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-4 text-xs font-black uppercase tracking-widest">Désignation</th>
            <th className="text-right py-4 text-xs font-black uppercase tracking-widest">Qté</th>
            <th className="text-right py-4 text-xs font-black uppercase tracking-widest">P.U</th>
            <th className="text-right py-4 text-xs font-black uppercase tracking-widest">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {vente.produits.map((p, i) => (
            <tr key={i}>
              <td className="py-4">
                <p className="font-bold">Produit #{p.produitId}</p>
              </td>
              <td className="text-right font-medium">{p.quantite}</td>
              <td className="text-right font-medium">{p.prixUnitaire.toLocaleString()}</td>
              <td className="text-right font-bold">{(p.quantite * p.prixUnitaire).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="space-y-2 border-t border-slate-100 pt-6 mb-12">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Montant HT</span>
          <span className="font-medium">{Math.round(montantHT).toLocaleString()} FCFA</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">TVA (18%)</span>
          <span className="font-medium">{Math.round(tva).toLocaleString()} FCFA</span>
        </div>
        <div className="flex justify-between items-center pt-4">
          <span className="text-lg font-black uppercase tracking-widest">Total TTC</span>
          <span className="text-2xl font-black text-blue-600">{vente.total.toLocaleString()} FCFA</span>
        </div>
        {totalPreviousDebt > 0 && (
          <div className="mt-6 pt-4 border-t border-dashed border-slate-200">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-red-500 font-bold uppercase tracking-widest text-[10px]">Dettes Antérieures</span>
              <span className="font-bold text-red-500">{totalPreviousDebt.toLocaleString()} FCFA</span>
            </div>
            <div className="flex justify-between items-center bg-red-50 p-3 rounded-xl mt-2">
              <span className="text-xs font-black text-red-700 uppercase tracking-widest">Total Général Dû</span>
              <span className="text-lg font-black text-red-700">{(vente.total + totalPreviousDebt).toLocaleString()} FCFA</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-50 p-6 rounded-2xl flex justify-between items-center mb-12">
        <div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Mode de Règlement</p>
          <p className="font-bold">{vente.methodePaiement}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Statut</p>
          <p className="text-blue-600 font-black uppercase tracking-widest">Payé</p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
        <p>Merci de votre visite chez SMART RETAIL !</p>
        <p className="mt-2 italic">Conservez ce ticket pour tout échange ou réclamation.</p>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt-content, #receipt-content * { visibility: visible; }
          #receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 2cm;
            box-shadow: none;
          }
          button { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default Receipt;
