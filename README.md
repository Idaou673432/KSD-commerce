# KSD COMMERCER - Smart Retail OS

Système d'exploitation intelligent pour boutique : gestion de stock prédictive, vision par ordinateur, analyse de prix IA et assistant business.

## Fonctionnalités

- **Gestion de Stock** : Suivi en temps réel des produits, alertes de stock bas.
- **Ventes & Facturation** : Enregistrement des ventes, gestion des méthodes de paiement.
- **Gestion des Clients** : Fidélisation, suivi des visites et des dettes.
- **Personnel** : Gestion des rôles et suivi des performances de vente.
- **Intelligence Artificielle** : Intégration de l'API Gemini pour des analyses business (analyses de prix, prévisions).
- **Temps Réel** : Synchronisation via Firebase Firestore.

## Technologies Utilisées

- **Frontend** : React 19, Tailwind CSS, Lucide React, Framer Motion.
- **Backend** : Express, Node.js.
- **Base de données** : Firebase Firestore.
- **Auth** : Firebase Authentication.
- **IA** : Google Gemini API.

## Installation et Utilisation

1.  **Variables d'environnement** :
    Copiez `.env.example` vers `.env` et remplissez vos clés API :
    ```env
    GEMINI_API_KEY=votre_cle_gemini
    ```

2.  **Configuration Firebase** :
    Configurez votre projet Firebase et placez vos identifiants dans `firebase-applet-config.json`.

3.  **Lancement en développement** :
    ```bash
    npm install
    npm run dev
    ```

4.  **Construction pour la production** :
    ```bash
    npm run build
    npm start
    ```

## Structure du Projet

- `src/` : Code source de l'application React.
- `server.ts` : Serveur Express (Backend).
- `lib/firebase.ts` : Configuration et initialisation de Firebase.
- `context/ShopContext.tsx` : Gestion de l'état global et intégration Firestore.
- `firestore.rules` : Règles de sécurité Firestore.
- `firebase-blueprint.json` : Modèle de données de la base de données.
