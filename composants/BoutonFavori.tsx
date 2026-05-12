"use client";

import { useFavoris } from '@/app/contexte/FavorisContext';

export default function BoutonFavori({ produit }: { produit: any }) {
  const { estFavori, basculerFavori } = useFavoris();
  const favori = estFavori(produit.id);

  return (
    <button 
      onClick={(e) => {
        e.preventDefault(); // Empêche de cliquer sur le lien du produit
        basculerFavori(produit);
      }}
      className={`p-3 rounded-full backdrop-blur-md transition-all active:scale-75 shadow-sm ${
        favori ? 'bg-black text-white' : 'bg-white/80 text-gray-400 hover:text-black'
      }`}
    >
      <svg className="w-5 h-5" fill={favori ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
    </button>
  );
}