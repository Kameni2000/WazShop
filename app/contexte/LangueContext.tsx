"use client";

import React, { createContext, useContext, useState } from 'react';

// --- LE DICTIONNAIRE ---
const traductions = {
  fr: {
    recherche: "Rechercher un article...",
    toutes: "Toutes",
    details: "Détails",
    epuise: "Épuisé",
    ajouter_panier: "Ajouter au panier",
    voir_panier: "Voir mon panier",
    total: "Total à payer",
    envoyer_commande: "Envoyer la commande",
    vide: "Aucun article ne correspond.",
    retour: "Retour à la boutique"
  },
  en: {
    recherche: "Search for an item...",
    toutes: "All",
    details: "Details",
    epuise: "Sold out",
    ajouter_panier: "Add to cart",
    voir_panier: "View my cart",
    total: "Total to pay",
    envoyer_commande: "Send order",
    vide: "No items match.",
    retour: "Back to shop"
  }
};

type Langue = 'fr' | 'en';
type ClesTraduction = keyof typeof traductions.fr;

interface LangueContextType {
  langue: Langue;
  changerLangue: (l: Langue) => void;
  t: (cle: ClesTraduction) => string;
}

const LangueContext = createContext<LangueContextType | undefined>(undefined);

export function FournisseurLangue({ children }: { children: React.ReactNode }) {
  const [langue, setLangue] = useState<Langue>(() => {
    if (typeof window === 'undefined') return 'fr';
    const langueSauvegardee = localStorage.getItem('wazshop_langue') as Langue;
    if (langueSauvegardee && (langueSauvegardee === 'fr' || langueSauvegardee === 'en')) {
      return langueSauvegardee;
    }
    return navigator.language.startsWith('en') ? 'en' : 'fr';
  });

  const changerLangue = (nouvelleLangue: Langue) => {
    setLangue(nouvelleLangue);
    localStorage.setItem('wazshop_langue', nouvelleLangue);
  };

  // La fonction magique pour traduire
  const t = (cle: ClesTraduction) => {
    return traductions[langue][cle] || traductions.fr[cle];
  };

  return (
    <LangueContext.Provider value={{ langue, changerLangue, t }}>
      {children}
    </LangueContext.Provider>
  );
}

export const useLangue = () => {
  const context = useContext(LangueContext);
  if (!context) throw new Error("useLangue doit être utilisé dans un FournisseurLangue");
  return context;
};