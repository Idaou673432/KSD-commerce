
import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import Modal from '../components/Modal';
import { FactureFournisseur, Dette, Client } from '../types';

const Purchases: React.FC = () => {
  const { factures, debts, clients, addFacture, deleteFacture, addDebt, addClient, deleteClient, addVente, produits, addProduit, updateProduit, ventes } = useShop();
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  
  const [invoiceType, setInvoiceType] = useState<'Vente' | 'Achat'>('Vente');
  
  const [invoiceItems, setInvoiceItems] = useState<{ nombre: number; designation: string; prix: number; prixVente: number; produitId?: string }[]>([
    { nombre: 1, designation: '', prix: 0, prixVente: 0 }
  ]);
  
  const [clientName, setClientName] = useState('');
  const [amountPaid, setAmountPaid] = useState(0);
  const [dueDate, setDueDate] = useState('');

  const addItem = () => {
    setInvoiceItems([...invoiceItems, { nombre: 1, designation: '', prix: 0, prixVente: 0 }]);
  };

  const removeItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...invoiceItems];
    let updatedItem = { ...newItems[index], [field]: value };

    // Auto-fill logic when designation changes
    if (field === 'designation') {
      const product = produits.find(p => p.nom.toLowerCase() === value.toLowerCase());
      if (product) {
        updatedItem = {
          ...updatedItem,
          produitId: product.id,
          prix: product.prixAchat,
          prixVente: product.prixVente
        };
      }
    }

    newItems[index] = updatedItem;
    setInvoiceItems(newItems);
  };

  const totalAmount = invoiceItems.reduce((sum, item) => sum + (item.nombre * (invoiceType === 'Vente' ? item.prixVente : item.prix)), 0);
  const unpaidAmount = totalAmount - amountPaid;

  const handleInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const existingClient = clients.find(c => c.nom.toLowerCase() === clientName.toLowerCase());
    const dateStr = new Date().toISOString().split('T')[0];
    
    if (invoiceType === 'Vente') {
      // 1. Record as a Sale
      addVente({
        date: dateStr,
        produits: invoiceItems.map(i => ({
          produitId: i.produitId || 'inconnu',
          quantite: i.nombre,
          prixUnitaire: i.prixVente
        })),
        total: totalAmount,
        clientId: existingClient?.id,
        clientNom: clientName,
        methodePaiement: 'Espèces'
      });
    } else {
      // 1. Record as a Purchase (Facture Fournisseur)
      addFacture({
        numero: `FAC-${Math.floor(Math.random() * 10000)}`,
        fournisseur: clientName || 'Fournisseur Inconnu',
        montant: totalAmount,
        date: dateStr,
        statut: unpaidAmount <= 0 ? 'Payée' : 'En attente',
        items: invoiceItems.map(i => ({
          designation: i.designation,
          quantite: i.nombre,
          prix: i.prix
        }))
      });
    }

    // 2. If there is an unpaid amount, automatically record in Debts
    if (unpaidAmount > 0 && clientName.trim()) {
      addDebt({
        clientId: existingClient?.id || `temp-${Math.random()}`,
        clientNom: clientName,
        montantTotal: totalAmount,
        montantPaye: amountPaid,
        montantRestant: unpaidAmount,
        dateCreation: dateStr,
        dateEcheance: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        statut: amountPaid > 0 ? 'Partiel' : 'En attente',
        notes: `Facture ${invoiceType} auto-générée: ${invoiceItems.map(i => i.designation).join(', ')}`
      });
    }

    // 3. Update Inventory (Stock)
    // Note: addVente already handles stock decrease in ShopContext.
    // For 'Achat', we need to increase stock here.
    if (invoiceType === 'Achat') {
      invoiceItems.forEach(item => {
        const existingProduct = produits.find(p => p.nom.toLowerCase() === item.designation.toLowerCase());
        if (existingProduct) {
          updateProduit(existingProduct.id, {
            stockActuel: existingProduct.stockActuel + item.nombre,
            prixAchat: item.prix,
            prixVente: item.prixVente || existingProduct.prixVente
          });
        } else {
          addProduit({
            nom: item.designation,
            categorie: 'Général',
            prixAchat: item.prix,
            prixVente: item.prixVente,
            stockActuel: item.nombre,
            stockMin: 5,
            unite: 'unité'
          });
        }
      });
    }

    setIsInvoiceModalOpen(false);
    // Reset form
    setInvoiceItems([{ nombre: 1, designation: '', prix: 0, prixVente: 0 }]);
    setClientName('');
    setAmountPaid(0);
    setDueDate('');
  };

  const totalPurchases = factures.reduce((sum, f) => sum + f.montant, 0);
  const totalSales = ventes.reduce((sum, v) => sum + v.total, 0);

  const handlePrint = (transaction: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const isVente = transaction.type === 'VENTE';
    const fullData = isVente 
      ? ventes.find(v => v.id === transaction.id)
      : factures.find(f => f.id === transaction.id);

    if (!fullData) return;

    const clientDebts = debts.filter(d => d.clientNom.toLowerCase() === transaction.nom.toLowerCase() && d.statut !== 'Payée');
    const totalPreviousDebt = clientDebts.reduce((sum, d) => sum + d.montantRestant, 0);

    const items = isVente 
      ? (fullData as any).produits.map((p: any) => {
          const prod = produits.find(pr => pr.id === p.produitId);
          return {
            designation: prod?.nom || 'Article inconnu',
            quantite: p.quantite,
            prix: p.prixUnitaire,
            total: p.quantite * p.prixUnitaire
          };
        })
      : (fullData as any).items?.map((i: any) => ({
          designation: i.designation,
          quantite: i.quantite,
          prix: i.prix,
          total: i.quantite * i.prix
        })) || [{ designation: 'Total Facture', quantite: 1, prix: transaction.montant, total: transaction.montant }];

    const html = `
      <html>
        <head>
          <title>Facture - ${transaction.id}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a1a; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #f0f0f0; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: 900; letter-spacing: -1px; }
            .info { margin-bottom: 30px; }
            .info p { margin: 5px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { text-align: left; background: #f9fafb; padding: 12px; font-size: 12px; text-transform: uppercase; color: #6b7280; }
            td { padding: 12px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
            .total-box { text-align: right; }
            .total-row { font-size: 18px; font-weight: 900; margin-top: 10px; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f0f0f0; padding-top: 20px; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">KSD COMMERCER</div>
            <div style="text-align: right">
              <h1 style="margin: 0; font-size: 20px;">FACTURE</h1>
              <p style="margin: 5px 0; font-size: 12px; color: #6b7280;">#${transaction.id}</p>
            </div>
          </div>
          
          <div class="info">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
              <div>
                <p style="font-weight: bold; color: #6b7280; text-transform: uppercase; font-size: 10px;">Émetteur</p>
                <p><strong>KSD COMMERCER</strong></p>
                <p>Bamako, Mali</p>
              </div>
              <div>
                <p style="font-weight: bold; color: #6b7280; text-transform: uppercase; font-size: 10px;">${isVente ? 'Client' : 'Fournisseur'}</p>
                <p><strong>${transaction.nom}</strong></p>
                <p>Date: ${transaction.date}</p>
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Désignation</th>
                <th>Quantité</th>
                <th>Prix Unitaire</th>
                <th style="text-align: right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${items.map((item: any) => `
                <tr>
                  <td>${item.designation}</td>
                  <td>${item.quantite}</td>
                  <td>${item.prix.toLocaleString()} FCFA</td>
                  <td style="text-align: right">${item.total.toLocaleString()} FCFA</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="total-box">
            <p style="color: #6b7280; font-size: 12px;">TOTAL À PAYER SUR CETTE FACTURE</p>
            <div class="total-row">${transaction.montant.toLocaleString()} FCFA</div>
            ${totalPreviousDebt > 0 ? `
              <div style="margin-top: 20px; padding-top: 10px; border-top: 1px dashed #f0f0f0;">
                <p style="color: #ef4444; font-size: 12px; font-weight: bold;">DETTES ANTÉRIEURES NON PAYÉES</p>
                <div style="font-size: 16px; font-weight: 900; color: #ef4444;">${totalPreviousDebt.toLocaleString()} FCFA</div>
              </div>
              <div style="margin-top: 10px; padding: 10px; background: #fef2f2; border-radius: 8px;">
                <p style="color: #b91c1c; font-size: 12px; font-weight: 900;">TOTAL GÉNÉRAL DÛ</p>
                <div style="font-size: 20px; font-weight: 900; color: #b91c1c;">${(transaction.montant + totalPreviousDebt).toLocaleString()} FCFA</div>
              </div>
            ` : ''}
          </div>

          <div class="footer">
            <p>Merci de votre confiance !</p>
            <p>Facture générée par Smart Retail OS</p>
          </div>

          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  // Combine and sort all transactions by date
  const allTransactions = [
    ...factures.map(f => ({ id: f.id, nom: f.fournisseur, montant: f.montant, date: f.date, type: 'ACHAT' })),
    ...ventes.map(v => ({ id: v.id, nom: v.clientNom || 'Client Anonyme', montant: v.total, date: v.date, type: 'VENTE' }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Transactions & Facturation</h2>
          <p className="text-slate-500 text-sm font-medium">Gérez vos ventes clients et achats fournisseurs au même endroit.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsInvoiceModalOpen(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center gap-2"
          >
            <i className="fas fa-file-invoice"></i>
            Nouvelle Facture
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-8 rounded-3xl border-emerald-500/20 bg-emerald-500/5">
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Total des Ventes</p>
          <h3 className="text-3xl font-black text-black">{totalSales.toLocaleString()} FCFA</h3>
          <p className="text-[10px] text-slate-500 mt-2 uppercase font-bold tracking-widest">{ventes.length} Ventes effectuées</p>
        </div>
        <div className="glass-card p-8 rounded-3xl border-blue-500/20 bg-blue-500/5">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Total des Achats</p>
          <h3 className="text-3xl font-black text-black">{totalPurchases.toLocaleString()} FCFA</h3>
          <p className="text-[10px] text-slate-500 mt-2 uppercase font-bold tracking-widest">{factures.length} Factures fournisseurs</p>
        </div>
        <div className="glass-card p-8 rounded-3xl border-red-500/20 bg-red-500/5">
          <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Total Dettes Clients</p>
          <h3 className="text-3xl font-black text-black">
            {debts.reduce((sum, d) => sum + d.montantRestant, 0).toLocaleString()} FCFA
          </h3>
          <p className="text-[10px] text-slate-500 mt-2 uppercase font-bold tracking-widest">{debts.filter(d => d.statut !== 'Payée').length} Dettes actives</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-1 glass-card rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transactions Récentes</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Type</th>
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Contact</th>
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Montant</th>
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allTransactions.length > 0 ? allTransactions.slice(0, 10).map((t) => (
                  <tr key={t.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                        t.type === 'VENTE' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600'
                      }`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="text-xs font-bold text-black">{t.nom}</p>
                      <p className="text-[9px] text-slate-500">{t.date}</p>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-black text-black">{t.montant.toLocaleString()} FCFA</span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handlePrint(t)}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-slate-100 text-blue-600 hover:bg-blue-600 hover:text-white transition-all"
                        title="Imprimer la facture"
                      >
                        <i className="fas fa-print text-[10px]"></i>
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="p-10 text-center text-[10px] text-slate-500 uppercase font-black opacity-30">Aucune transaction</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Debts */}
        <div className="lg:col-span-1 glass-card rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dettes Récentes</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Client</th>
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Restant</th>
                  <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {debts.length > 0 ? debts.map((d) => (
                  <tr key={d.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <p className="text-xs font-bold text-black">{d.clientNom}</p>
                      <p className="text-[9px] text-slate-500">{d.dateCreation}</p>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-black text-red-600">{d.montantRestant.toLocaleString()} FCFA</span>
                    </td>
                    <td className="p-4">
                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                        d.statut === 'Payée' ? 'bg-emerald-500/10 text-emerald-600' : 
                        d.statut === 'Partiel' ? 'bg-orange-500/10 text-orange-600' : 
                        'bg-blue-500/10 text-blue-600'
                      }`}>
                        {d.statut}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="p-10 text-center text-[10px] text-slate-500 uppercase font-black opacity-30">Aucune dette enregistrée</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal Nouvelle Facture */}
      <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="Nouvelle Transaction">
        <form onSubmit={handleInvoiceSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button 
              type="button"
              onClick={() => setInvoiceType('Vente')}
              className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${invoiceType === 'Vente' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Vente (Sortie Stock)
            </button>
            <button 
              type="button"
              onClick={() => setInvoiceType('Achat')}
              className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${invoiceType === 'Achat' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Achat (Entrée Stock)
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                {invoiceType === 'Vente' ? 'Nom du Client' : 'Nom du Fournisseur'}
              </label>
              <input 
                required
                list="clients-datalist"
                placeholder={invoiceType === 'Vente' ? "Entrez le nom du client" : "Entrez le nom du fournisseur"}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
              />
              <datalist id="clients-datalist">
                {clients.map(c => (
                  <option key={c.id} value={c.nom} />
                ))}
              </datalist>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Articles</label>
                <button 
                  type="button"
                  onClick={addItem}
                  className="text-[10px] font-black text-blue-600 uppercase hover:text-blue-500"
                >
                  + Ajouter un article
                </button>
              </div>
              
              <div className="space-y-3">
                {invoiceItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-2">
                      <input 
                        type="number"
                        placeholder="Nb"
                        className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-xs text-black"
                        value={item.nombre}
                        onChange={e => updateItem(index, 'nombre', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-5">
                      <input 
                        list="products-list"
                        placeholder="Désignation"
                        className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-xs text-black"
                        value={item.designation}
                        onChange={e => updateItem(index, 'designation', e.target.value)}
                      />
                      <datalist id="products-list">
                        {produits.map(p => (
                          <option key={p.id} value={p.nom} />
                        ))}
                      </datalist>
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number"
                        placeholder="Prix A."
                        className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-xs text-black"
                        value={item.prix}
                        onChange={e => updateItem(index, 'prix', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number"
                        placeholder="Prix V."
                        className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-xs text-black"
                        value={item.prixVente}
                        onChange={e => updateItem(index, 'prixVente', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-1">
                      <button 
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-500/50 hover:text-red-500"
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-4">
              <div className="space-y-1">
                <p className="text-[9px] font-black text-slate-500 uppercase">Total</p>
                <p className="text-sm font-black text-black">{totalAmount.toLocaleString()} FCFA</p>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-black text-blue-600 uppercase">Payé</p>
                <input 
                  type="number"
                  className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 text-xs text-black"
                  value={amountPaid}
                  onChange={e => setAmountPaid(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-black text-red-600 uppercase">Non Payé</p>
                <p className="text-sm font-black text-red-600">{unpaidAmount.toLocaleString()} FCFA</p>
              </div>
            </div>

            {unpaidAmount > 0 && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Date d'échéance (pour la dette)</label>
                <input 
                  type="date"
                  required 
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-black" 
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)} 
                />
              </div>
            )}
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-white transition-all">
            Enregistrer la Facture {unpaidAmount > 0 && '& Créer Dette'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Purchases;
