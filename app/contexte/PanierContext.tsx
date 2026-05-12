"use client";

import React, { createContext, useContext, useState } from 'react';

type ArticlePanier = {
  id: string;
  nom: string;
  prix: number;
  image_url: string;
  quantite: number;
  vendeur_telephone: string;
};

interface PanierContextType {
  articles: ArticlePanier[];
  ajouterAuPanier: (article: ArticlePanier) => void;
  retirerDuPanier: (id: string) => void;
  viderPanier: () => void;
  total: number;
  telephoneVendeur: string | null;
}

const PanierContext = createContext<PanierContextType | undefined>(undefined);

export function FournisseurPanier({ children }: { children: React.ReactNode }) {
  const [articles, setArticles] = useState<ArticlePanier[]>([]);

  // Empêcher de mélanger les articles de deux boutiques différentes
  const ajouterAuPanier = (nouvelArticle: ArticlePanier) => {
    setArticles((articlesActuels) => {
      // Si le panier contient des articles d'un autre vendeur, on le vide d'abord
      const panierNettoye = articlesActuels.length > 0 && articlesActuels[0].vendeur_telephone !== nouvelArticle.vendeur_telephone 
        ? [] 
        : articlesActuels;

      const articleExistant = panierNettoye.find((a) => a.id === nouvelArticle.id);
      
      if (articleExistant) {
        return panierNettoye.map((a) => a.id === nouvelArticle.id ? { ...a, quantite: a.quantite + 1 } : a);
      }
      return [...panierNettoye, { ...nouvelArticle, quantite: 1 }];
    });
  };

  const retirerDuPanier = (id: string) => {
    setArticles((articlesActuels) => articlesActuels.filter((a) => a.id !== id));
  };

  const viderPanier = () => setArticles([]);

  const total = articles.reduce((somme, article) => somme + (article.prix * article.quantite), 0);
  const telephoneVendeur = articles.length > 0 ? articles[0].vendeur_telephone : null;

  return (
    <PanierContext.Provider value={{ articles, ajouterAuPanier, retirerDuPanier, viderPanier, total, telephoneVendeur }}>
      {children}
    </PanierContext.Provider>
  );
}

export const usePanier = () => {
  const context = useContext(PanierContext);
  if (!context) throw new Error("usePanier doit être utilisé dans un FournisseurPanier");
  return context;
};