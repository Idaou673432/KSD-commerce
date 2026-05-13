
export interface Client {
  id: string;
  nom: string;
  telephone: string;
  pointsFidelite: number;
  derniereVisite: string;
  statut: 'VIP' | 'Régulier' | 'Nouveau';
  habitudesAchat: string[];
}

export interface Produit {
  id: string;
  nom: string;
  categorie: string;
  prixAchat: number;
  prixVente: number;
  stockActuel: number;
  stockMin: number;
  unite: string;
  dateExpiration?: string;
  image?: string;
}

export interface Vente {
  id: string;
  date: string;
  produits: { produitId: string; quantite: number; prixUnitaire: number }[];
  total: number;
  clientId?: string;
  clientNom?: string;
  methodePaiement: 'Espèces' | 'Carte' | 'Mobile Money';
}

export interface FactureFournisseur {
  id: string;
  numero: string;
  fournisseur: string;
  montant: number;
  date: string;
  statut: 'Payée' | 'En attente' | 'Retard';
  items?: { designation: string; quantite: number; prix: number }[];
}

export interface Personnel {
  id: string;
  nom: string;
  role: 'Vendeur' | 'Manager' | 'Admin';
  ventesMois: number;
  statut: 'En ligne' | 'Hors ligne';
}

export interface StockPrediction {
  produitId: string;
  nom: string;
  dateRuptureEstimee: string;
  quantiteSuggeree: number;
  confiance: number;
}

export interface PricingAnalysis {
  produitId: string;
  nom: string;
  prixActuel: number;
  prixSuggere: number;
  raison: string;
  impactEstime: string;
}

export interface OCRReceiptResult {
  fournisseur?: string;
  date?: string;
  total?: number;
  produits?: { nom: string; quantite: number; prix: number }[];
}

export interface Dette {
  id: string;
  clientId: string;
  clientNom: string;
  montantTotal: number;
  montantPaye: number;
  montantRestant: number;
  dateCreation: string;
  dateDernierPaiement?: string;
  dateEcheance: string;
  statut: 'En attente' | 'Partiel' | 'Payée';
  notes?: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
