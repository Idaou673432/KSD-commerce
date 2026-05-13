
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Client, Produit, Vente, FactureFournisseur, Personnel, Dette } from '../types';

import { db } from '../lib/firebase';
import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  updateDoc, 
  onSnapshot,
  query,
  where,
  getDoc
} from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface ShopContextType {
  clients: Client[];
  produits: Produit[];
  ventes: Vente[];
  factures: FactureFournisseur[];
  personnel: Personnel[];
  debts: Dette[];
  currentAdmin: Personnel;
  appName: string;
  appPassword: string;
  setAppName: (name: string) => void;
  setAppPassword: (password: string) => void;
  addClient: (client: Omit<Client, 'id'>) => void;
  deleteClient: (id: string) => void;
  addProduit: (produit: Omit<Produit, 'id'>) => void;
  updateProduit: (id: string, updates: Partial<Produit>) => void;
  deleteProduit: (id: string) => void;
  addVente: (vente: Omit<Vente, 'id'>) => void;
  addFacture: (facture: Omit<FactureFournisseur, 'id'>) => void;
  deleteFacture: (id: string) => void;
  addPersonnel: (member: Omit<Personnel, 'id'>) => void;
  updatePersonnel: (id: string, updates: Partial<Personnel>) => void;
  deletePersonnel: (id: string) => void;
  addDebt: (debt: Omit<Dette, 'id'>) => void;
  updateDebt: (id: string, updates: Partial<Dette>) => void;
  deleteDebt: (id: string) => void;
  setCurrentAdmin: (admin: Personnel) => void;
  isLoaded: boolean;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [personnel, setPersonnel] = useState<Personnel[]>([
    { id: 'admin-001', nom: 'MOHAMED DAOU', role: 'Admin', ventesMois: 0, statut: 'En ligne' },
  ]);

  const [currentAdmin, setCurrentAdminState] = useState<Personnel>(personnel[0]);

  const [clients, setClients] = useState<Client[]>([]);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [ventes, setVentes] = useState<Vente[]>([]);
  const [factures, setFactures] = useState<FactureFournisseur[]>([]);
  const [debts, setDebts] = useState<Dette[]>([]);
  const [appName, setAppName] = useState<string>('KSD COMMERCER');
  const [appPassword, setAppPassword] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from Firebase
  useEffect(() => {
    const unsubPersonnel = onSnapshot(collection(db, 'personnel'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Personnel));
      setPersonnel(data.length > 0 ? data : [{ id: 'admin-001', nom: 'MOHAMED DAOU', role: 'Admin', ventesMois: 0, statut: 'En ligne' }]);
      if (data.length > 0) setCurrentAdminState(data[0]);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'personnel'));

    const unsubClients = onSnapshot(collection(db, 'clients'), (snapshot) => {
      setClients(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Client)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'clients'));

    const unsubProduits = onSnapshot(collection(db, 'produits'), (snapshot) => {
      setProduits(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Produit)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'produits'));

    const unsubVentes = onSnapshot(collection(db, 'ventes'), (snapshot) => {
      setVentes(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Vente)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'ventes'));

    const unsubFactures = onSnapshot(collection(db, 'factures'), (snapshot) => {
      setFactures(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as FactureFournisseur)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'factures'));

    const unsubDebts = onSnapshot(collection(db, 'debts'), (snapshot) => {
      setDebts(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Dette)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'debts'));

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        if (data.appName) setAppName(data.appName);
        if (data.appPassword) setAppPassword(data.appPassword);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/global'));

    setIsLoaded(true);

    return () => {
      unsubPersonnel();
      unsubClients();
      unsubProduits();
      unsubVentes();
      unsubFactures();
      unsubDebts();
      unsubSettings();
    };
  }, []);

  const saveSettings = async (updates: Partial<{ appName: string, appPassword: string }>) => {
    try {
      await setDoc(doc(db, 'settings', 'global'), updates, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
    }
  };

  const addClient = async (client: Omit<Client, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    try {
      await setDoc(doc(db, 'clients', id), client);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `clients/${id}`);
    }
  };

  const deleteClient = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'clients', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `clients/${id}`);
    }
  };

  const addProduit = async (produit: Omit<Produit, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    try {
      await setDoc(doc(db, 'produits', id), produit);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `produits/${id}`);
    }
  };

  const updateProduit = async (id: string, updates: Partial<Produit>) => {
    try {
      await updateDoc(doc(db, 'produits', id), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `produits/${id}`);
    }
  };

  const deleteProduit = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'produits', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `produits/${id}`);
    }
  };

  const addVente = async (vente: Omit<Vente, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    try {
      await setDoc(doc(db, 'ventes', id), vente);
      // Update stock
      for (const item of vente.produits) {
        const prodRef = doc(db, 'produits', item.produitId);
        const prodSnap = await getDoc(prodRef);
        if (prodSnap.exists()) {
          await updateDoc(prodRef, {
            stockActuel: prodSnap.data().stockActuel - item.quantite
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `ventes/${id}`);
    }
  };

  const addFacture = async (facture: Omit<FactureFournisseur, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    try {
      await setDoc(doc(db, 'factures', id), facture);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `factures/${id}`);
    }
  };

  const deleteFacture = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'factures', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `factures/${id}`);
    }
  };

  const addPersonnel = async (member: Omit<Personnel, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    try {
      await setDoc(doc(db, 'personnel', id), member);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `personnel/${id}`);
    }
  };

  const updatePersonnel = async (id: string, updates: Partial<Personnel>) => {
    try {
      await updateDoc(doc(db, 'personnel', id), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `personnel/${id}`);
    }
  };

  const deletePersonnel = async (id: string) => {
    if (id === currentAdmin.id) return alert("Impossible de supprimer le compte actif.");
    try {
      await deleteDoc(doc(db, 'personnel', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `personnel/${id}`);
    }
  };

  const addDebt = async (debt: Omit<Dette, 'id'>) => {
    const existingDebt = debts.find(d => d.clientId === debt.clientId && d.statut !== 'Payée');
    if (existingDebt) {
      const updates = {
        montantTotal: existingDebt.montantTotal + debt.montantTotal,
        montantRestant: existingDebt.montantRestant + debt.montantTotal,
        statut: 'Partiel' as const,
        notes: existingDebt.notes ? `${existingDebt.notes} | Nouvelle dette: ${debt.montantTotal}` : debt.notes
      };
      await updateDebt(existingDebt.id, updates);
    } else {
      const id = Math.random().toString(36).substr(2, 9);
      try {
        await setDoc(doc(db, 'debts', id), debt);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `debts/${id}`);
      }
    }
  };

  const updateDebt = async (id: string, updates: Partial<Dette>) => {
    try {
      const debtRef = doc(db, 'debts', id);
      const debtSnap = await getDoc(debtRef);
      if (debtSnap.exists()) {
        const d = { ...debtSnap.data(), id: debtSnap.id } as Dette;
        const updated = { ...d, ...updates };
        if (updates.montantTotal !== undefined || updates.montantPaye !== undefined) {
          updated.montantRestant = updated.montantTotal - updated.montantPaye;
          if (updated.montantRestant <= 0) {
            updated.statut = 'Payée';
            updated.montantRestant = 0;
          } else if (updated.montantPaye > 0) {
            updated.statut = 'Partiel';
          } else {
            updated.statut = 'En attente';
          }
        }
        await setDoc(debtRef, updated);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `debts/${id}`);
    }
  };

  const deleteDebt = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'debts', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `debts/${id}`);
    }
  };

  const setCurrentAdmin = (admin: Personnel) => setCurrentAdminState(admin);

  return (
    <ShopContext.Provider value={{ 
      clients, produits, ventes, factures, personnel, debts, currentAdmin,
      appName, appPassword, 
      setAppName: (name) => { setAppName(name); saveSettings({ appName: name }); }, 
      setAppPassword: (pw) => { setAppPassword(pw); saveSettings({ appPassword: pw }); },
      addClient, deleteClient, 
      addProduit, updateProduit, deleteProduit,
      addVente,
      addFacture, deleteFacture,
      addPersonnel, updatePersonnel, deletePersonnel,
      addDebt, updateDebt, deleteDebt,
      setCurrentAdmin,
      isLoaded
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within ShopProvider');
  return context;
};
