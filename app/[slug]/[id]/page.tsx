"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { usePanier } from '@/app/contexte/PanierContext';
import PanierFlottant from '@/composants/PanierFlottant';
import Link from 'next/link';
import { genererLienWhatsApp } from '@/utils/whatsapp';

export default function PageProduit() {
  const params = useParams();
  const slug = params?.slug as string;
  const id = params?.id as string;
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { ajouterAuPanier } = usePanier();

  const [produit, setProduit] = useState<any>(null);
  const [vendeur, setVendeur] = useState<any>(null);
  const [produitsSimilaires, setProduitsSimilaires] = useState<any[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const fetchDonnees = async () => {
      // 1. Récupérer le produit spécifique par son ID
      const { data: dataProduit } = await supabase
        .from('produits')
        .select('*')
        .eq('id', id)
        .single();

      if (!dataProduit) {
        setChargement(false);
        return;
      }
      setProduit(dataProduit);

      // 2. Récupérer les informations du vendeur
      const { data: dataVendeur } = await supabase
        .from('vendeurs')
        .select('*')
        .eq('id', dataProduit.vendeur_id)
        .single();
      
      setVendeur(dataVendeur);

      // 3. Récupérer les produits similaires (même vendeur, excluant l'actuel)
      const { data: dataSimilaires } = await supabase
        .from('produits')
        .select('*')
        .eq('vendeur_id', dataProduit.vendeur_id)
        .neq('id', id)
        .limit(4);
        
      if (dataSimilaires) setProduitsSimilaires(dataSimilaires);

      setChargement(false);
    };

    fetchDonnees();
  }, [id, supabase]);

  if (chargement) {
    return <div className="min-h-screen flex items-center justify-center bg-white text-gray-300 font-black tracking-tighter">WAZSHOP...</div>;
  }

  if (!produit || !vendeur) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <h1 className="text-2xl font-black mb-4">Article introuvable</h1>
        <Link href={`/${slug}`} className="text-sm font-bold border-b-2 border-black pb-1">Retourner à la boutique</Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white text-gray-900 font-sans pb-32">
      
      {/* BARRE DE NAVIGATION */}
      <nav className="p-6 bg-white/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between">
        <Link href={`/${slug}`} className="text-xs font-black uppercase tracking-widest flex items-center gap-2 group">
          <span className="group-hover:-translate-x-1 transition-transform">←</span> {vendeur.nom_boutique}
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto md:grid md:grid-cols-2 md:gap-12 md:px-6">
        
        {/* IMAGE PRINCIPALE */}
        <div className="relative aspect-[4/5] bg-gray-50 md:rounded-[2.5rem] overflow-hidden">
          <img 
            src={produit.image_url} 
            alt={produit.nom} 
            className="w-full h-full object-cover"
          />
          {produit.categorie && (
            <span className="absolute top-6 left-6 bg-black text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl">
              {produit.categorie}
            </span>
          )}
        </div>

        {/* CONTENU ET INFOS */}
        <div className="p-8 md:px-0 flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-black leading-none tracking-tighter mb-4">
              {produit.nom}
            </h1>
            <p className="text-2xl font-light text-gray-400">
              {produit.prix.toLocaleString()} FCFA
            </p>
          </div>

          <div className="space-y-6 mb-12">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-300 mb-3">Description</h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                {produit.description || "Aucune description détaillée pour cet article."}
              </p>
            </div>

            <div className="flex items-center gap-3 py-4 border-y border-gray-100">
              <div className={`w-2 h-2 rounded-full ${produit.stock > 0 ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`} />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                {produit.stock > 0 ? `${produit.stock} articles disponibles` : 'Rupture de stock'}
              </span>
            </div>
          </div>

          {/* ACTIONS : PANIER & ACHAT DIRECT */}
          <div className="flex flex-col gap-4">
            
            {/* Bouton 1 : Ajouter au panier */}
            <button 
              onClick={() => ajouterAuPanier({
                id: produit.id,
                nom: produit.nom,
                prix: produit.prix,
                image_url: produit.image_url,
                quantite: 1,
                vendeur_telephone: vendeur.telephone
              })}
              disabled={produit.stock <= 0}
              className={`w-full py-5 rounded-[1.5rem] font-black uppercase tracking-widest transition-all active:scale-95 shadow-xl ${
                produit.stock > 0 
                ? 'text-black bg-gray-100 hover:bg-gray-200' 
                : 'bg-gray-50 text-gray-300 cursor-not-allowed shadow-none'
              }`}
            >
              {produit.stock > 0 ? "Ajouter au panier" : "Épuisé"}
            </button>

            {/* Bouton 2 : Commander directement sur WhatsApp (La fameuse balise <a>) */}
            <a 
              href={produit.stock > 0 ? genererLienWhatsApp(vendeur.telephone, produit.nom, produit.prix) : "#"}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center gap-3 w-full py-5 rounded-[1.5rem] font-black uppercase tracking-widest transition-all active:scale-95 shadow-2xl ${
                produit.stock > 0 
                ? 'text-white' 
                : 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none hidden'
              }`}
              style={produit.stock > 0 ? { backgroundColor: vendeur.theme_color || '#000000' } : {}}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.364a6.208 6.208 0 0 1-3.179-.876l-.228-.135-2.364.62.63-2.302-.149-.236a6.223 6.223 0 0 1-.951-3.327c-.004-3.439 2.796-6.231 6.235-6.235a6.216 6.216 0 0 1 4.41 1.83 6.22 6.22 0 0 1 1.819 4.407c-.002 3.44-2.8 6.234-6.22 6.234z"/>
                <path d="M11.846 9.773c-.15-.075-.888-.438-1.025-.488-.137-.05-.237-.075-.337.075-.1.15-.387.488-.475.588-.088.1-.175.112-.325.037-.15-.075-.634-.233-1.207-.745-.445-.397-.747-.887-.834-1.037-.087-.15-.009-.231.066-.306.067-.067.15-.175.225-.262.075-.087.1-.15.15-.25.05-.1.025-.187-.012-.262-.037-.075-.337-.812-.462-1.112-.125-.287-.25-.25-.337-.25h-.287c-.1 0-.262.037-.412.2a1.53 1.53 0 0 0-.462 1.137c0 1.05.775 2.062.887 2.212.112.15 1.5 2.287 3.637 3.212.5.212.887.337 1.187.437.5.162.962.137 1.325.087.412-.062 1.287-.525 1.462-1.037.175-.512.175-.95.125-1.037-.05-.087-.187-.137-.337-.212z"/>
              </svg>
              Commander de suite
            </a>
            
          </div>
        </div>
      </div>

      {/* SECTION : PRODUITS SIMILAIRES */}
      {produitsSimilaires.length > 0 && (
        <section className="mt-24 px-6 max-w-4xl mx-auto">
          <div className="flex justify-between items-end mb-8">
            <h3 className="text-xl font-black uppercase tracking-tighter">Vous aimerez aussi</h3>
            <Link href={`/${slug}`} className="text-[10px] font-black uppercase border-b-2 border-black pb-1">Voir tout</Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {produitsSimilaires.map((sim) => (
              <Link href={`/${slug}/${sim.id}`} key={sim.id} className="group">
                <div className="aspect-square rounded-[2rem] overflow-hidden mb-4 bg-gray-50 border border-gray-100 group-hover:shadow-lg transition-all duration-500">
                  <img 
                    src={sim.image_url} 
                    alt={sim.nom} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                </div>
                <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{sim.nom}</h4>
                <p className="text-xs font-bold text-gray-400">{sim.prix.toLocaleString()} FCFA</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Le panier flottant apparaîtra dès qu'un article est ajouté */}
      <PanierFlottant />
    </main>
  );
}