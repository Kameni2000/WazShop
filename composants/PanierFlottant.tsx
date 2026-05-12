"use client";

import { useState } from 'react';
import { usePanier } from '@/app/contexte/PanierContext';
import { genererLienWhatsAppPanier } from '@/utils/whatsapp';

export default function PanierFlottant() {
  const { articles, total, retirerDuPanier, telephoneVendeur } = usePanier();
  const [ouvert, setOuvert] = useState(false);

  // Si le panier est vide, on ne retourne rien (le composant est invisible)
  if (articles.length === 0) return null;

  return (
    <>
      {/* BOUTON FLOTTANT RÉDUIT (Visible quand on navigue) */}
      {!ouvert && (
        <div className="fixed bottom-6 left-0 right-0 px-4 z-50 flex justify-center animate-fade-in-up">
          <button 
            onClick={() => setOuvert(true)}
            className="bg-black text-white px-6 py-4 rounded-full font-black uppercase tracking-widest shadow-2xl flex items-center gap-4 hover:scale-105 transition-transform"
          >
            <span className="bg-white text-black px-3 py-1 rounded-full text-xs font-black">
              {articles.reduce((acc, a) => acc + a.quantite, 0)}
            </span>
            Voir mon panier ({total.toLocaleString()} FCFA)
          </button>
        </div>
      )}

      {/* PANIER DÉROULÉ (Modal qui s'ouvre au clic) */}
      {ouvert && (
        <div className="fixed inset-0 z-50 flex justify-center items-end sm:items-center bg-black/40 backdrop-blur-sm transition-opacity">
          
          <div className="bg-white w-full max-w-md sm:rounded-[2.5rem] rounded-t-[2.5rem] p-8 shadow-2xl animate-slide-up">
            
            {/* EN-TÊTE DU PANIER */}
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-gray-900">Mon Panier</h2>
              <button 
                onClick={() => setOuvert(false)} 
                className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-200 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* LISTE DES ARTICLES */}
            <div className="space-y-4 max-h-[50vh] overflow-y-auto mb-8 pr-2">
              {articles.map((article) => (
                <div key={article.id} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <img src={article.image_url} alt={article.nom} className="w-16 h-16 object-cover rounded-xl shadow-sm" />
                  
                  <div className="flex-1">
                    <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{article.nom}</h3>
                    <p className="text-xs font-black text-gray-400 mt-1">
                      {article.quantite} × {article.prix.toLocaleString()} FCFA
                    </p>
                  </div>

                  <button 
                    onClick={() => retirerDuPanier(article.id)} 
                    className="text-red-500 w-8 h-8 flex items-center justify-center text-xl font-bold hover:bg-red-50 rounded-lg transition-colors"
                    title="Retirer l'article"
                  >
                    -
                  </button>
                </div>
              ))}
            </div>

            {/* PIED DE PAGE : TOTAL ET VALIDATION */}
            <div className="border-t-2 border-gray-100 pt-6">
              
              <div className="flex justify-between items-center mb-8">
                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Total à payer</span>
                <span className="text-3xl font-black text-gray-900">{total.toLocaleString()} FCFA</span>
              </div>

              {/* LE BOUTON WHATSAPP DU PANIER */}
              <a 
                href={telephoneVendeur ? genererLienWhatsAppPanier(telephoneVendeur, articles, total) : "#"}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOuvert(false)}
                className="flex items-center justify-center gap-3 w-full bg-[#25D366] text-white py-5 rounded-[1.5rem] font-black uppercase tracking-widest hover:bg-[#1ebd5a] active:scale-95 transition-all shadow-xl"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.364a6.208 6.208 0 0 1-3.179-.876l-.228-.135-2.364.62.63-2.302-.149-.236a6.223 6.223 0 0 1-.951-3.327c-.004-3.439 2.796-6.231 6.235-6.235a6.216 6.216 0 0 1 4.41 1.83 6.22 6.22 0 0 1 1.819 4.407c-.002 3.44-2.8 6.234-6.22 6.234z"/>
                  <path d="M11.846 9.773c-.15-.075-.888-.438-1.025-.488-.137-.05-.237-.075-.337.075-.1.15-.387.488-.475.588-.088.1-.175.112-.325.037-.15-.075-.634-.233-1.207-.745-.445-.397-.747-.887-.834-1.037-.087-.15-.009-.231.066-.306.067-.067.15-.175.225-.262.075-.087.1-.15.15-.25.05-.1.025-.187-.012-.262-.037-.075-.337-.812-.462-1.112-.125-.287-.25-.25-.337-.25h-.287c-.1 0-.262.037-.412.2a1.53 1.53 0 0 0-.462 1.137c0 1.05.775 2.062.887 2.212.112.15 1.5 2.287 3.637 3.212.5.212.887.337 1.187.437.5.162.962.137 1.325.087.412-.062 1.287-.525 1.462-1.037.175-.512.175-.95.125-1.037-.05-.087-.187-.137-.337-.212z"/>
                </svg>
                Envoyer la commande
              </a>
            </div>
            
          </div>
        </div>
      )}
    </>
  );
}