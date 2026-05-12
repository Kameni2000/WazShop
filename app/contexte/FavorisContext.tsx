"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Favori {
  id: string;
  nom: string;
  prix: number;
  image_url: string;
}

interface FavorisContextType {
  favoris: Favori[];
  estFavori: (id: string) => boolean;
  basculerFavori: (produit: Favori) => void;
}

const FavorisContext = createContext<FavorisContextType | undefined>(undefined);

export function FournisseurFavoris({ children }: { children: React.ReactNode }) {
  const [favoris, setFavoris] = useState<Favori[]>(() => {
    if (typeof window === 'undefined') return [];
    const sauvegarde = localStorage.getItem('wazshop_favoris');
    return sauvegarde ? JSON.parse(sauvegarde) : [];
  });

  // Sauvegarder à chaque modification
  useEffect(() => {
    localStorage.setItem('wazshop_favoris', JSON.stringify(favoris));
  }, [favoris]);

  const estFavori = (id: string) => favoris.some(f => f.id === id);

  const basculerFavori = (produit: Favori) => {
    setFavoris(prev => 
      prev.some(f => f.id === produit.id)
        ? prev.filter(f => f.id !== produit.id)
        : [...prev, produit]
    );
  };

  return (
    <FavorisContext.Provider value={{ favoris, estFavori, basculerFavori }}>
      {children}
    </FavorisContext.Provider>
  );
}

export const useFavoris = () => {
  const context = useContext(FavorisContext);
  if (!context) throw new Error("useFavoris doit être utilisé dans un FournisseurFavoris");
  return context;
};