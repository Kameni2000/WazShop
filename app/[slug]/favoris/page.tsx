"use client";

import { useFavoris } from '@/app/contexte/FavorisContext';
import Link from 'next/link';

export default function PageWishlist({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const { favoris } = useFavoris();

  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans p-6 pb-24">
      <nav className="mb-10 flex items-center justify-between">
        <Link href={`/${slug}`} className="text-xs font-black uppercase tracking-widest">
          ← Boutique
        </Link>
        <h1 className="text-xl font-black uppercase tracking-tighter text-center">Mes Coups de Cœur</h1>
        <div className="w-10"></div> {/* Équilibre visuel */}
      </nav>

      {favoris.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-[2.5rem] border border-dashed border-gray-200">
          <p className="text-gray-400 font-bold mb-6">Votre liste est vide.</p>
          <Link href={`/${slug}`} className="bg-black text-white px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
            Explorer les produits
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6">
          {favoris.map((produit) => (
            <div key={produit.id} className="group">
              <Link href={`/${slug}/${produit.id}`} className="block relative aspect-square rounded-[2rem] overflow-hidden mb-3 bg-gray-100">
                <img src={produit.image_url} alt={produit.nom} className="w-full h-full object-cover" />
              </Link>
              <h3 className="font-bold text-sm text-gray-900">{produit.nom}</h3>
              <p className="text-xs font-black text-gray-400 uppercase">{produit.prix.toLocaleString()} FCFA</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}