"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';
import Image from 'next/image';
import PanierFlottant from '@/composants/PanierFlottant';

export default function VitrineVendeur() {
  const params = useParams();
  const slug = params?.slug as string;
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [vendeur, setVendeur] = useState<any>(null);
  const [produits, setProduits] = useState<any[]>([]);
  const [chargement, setChargement] = useState(true);

  // --- ÉTATS : RECHERCHE ET FILTRES ---
  const [recherche, setRecherche] = useState('');
  const [categorieActive, setCategorieActive] = useState('Toutes');

  useEffect(() => {
    const fetchBoutique = async () => {
      const { data: dataVendeur } = await supabase.from('vendeurs').select('*').eq('slug', slug).single();
      if (!dataVendeur) { setChargement(false); return; }
      setVendeur(dataVendeur);

      const { data: dataProduits } = await supabase.from('produits').select('*').eq('vendeur_id', dataVendeur.id).order('date_ajout', { ascending: false });
      if (dataProduits) setProduits(dataProduits);
      
      // Notification silencieuse : Incrémenter les visites
      supabase.from('vendeurs').update({ visites: (dataVendeur.visites || 0) + 1 }).eq('id', dataVendeur.id).then();
      
      setChargement(false);
    };
    fetchBoutique();
  }, [slug, supabase]);

  // --- LOGIQUE DE NOTIFICATION : BADGE "NOUVEAU" ---
  const estNouveau = (dateAjout: string) => {
    if (!dateAjout) return false;
    const difference = new Date().getTime() - new Date(dateAjout).getTime();
    const jours = difference / (1000 * 3600 * 24);
    return jours <= 7; // Affiché pendant 7 jours
  };

  // --- CONFIGURATION DES THÈMES ---
  const getConfigTheme = (nomTheme: string) => {
    const themes: Record<string, any> = {
      minimal: {
        fondPage: "bg-white",
        textePage: "text-gray-900",
        texteSecondaire: "text-gray-400",
        carte: "bg-white border border-gray-100",
        arrondi: "rounded-[2rem]",
        typoTitre: "font-black uppercase tracking-tighter"
      },
      luxe: {
        fondPage: "bg-stone-50",
        textePage: "text-stone-900",
        texteSecondaire: "text-stone-500",
        carte: "bg-white shadow-md border border-stone-200",
        arrondi: "rounded-none",
        typoTitre: "font-serif font-medium tracking-widest uppercase"
      },
      afro: {
        fondPage: "bg-[#FFFBF0]",
        textePage: "text-amber-950",
        texteSecondaire: "text-orange-800/60",
        carte: "bg-white border-2 border-orange-100 shadow-sm",
        arrondi: "rounded-[3rem]",
        typoTitre: "font-black tracking-tight"
      },
      dark: {
        fondPage: "bg-zinc-950",
        textePage: "text-white",
        texteSecondaire: "text-zinc-500",
        carte: "bg-zinc-900 border border-zinc-800",
        arrondi: "rounded-[1.5rem]",
        typoTitre: "font-black tracking-widest uppercase"
      },
      fashion: {
        fondPage: "bg-rose-50",
        textePage: "text-rose-950",
        texteSecondaire: "text-rose-400",
        carte: "bg-white border border-rose-100 shadow-xl",
        arrondi: "rounded-none",
        typoTitre: "font-black italic uppercase tracking-tighter"
      }
    };
    return themes[nomTheme] || themes.minimal;
  };

  if (chargement) return <div className="min-h-screen flex items-center justify-center bg-white text-gray-300 font-bold">WazShop...</div>;
  if (!vendeur) return <div className="text-center py-20 font-bold">Boutique introuvable.</div>;

  const cssTheme = getConfigTheme(vendeur.theme || 'minimal');

  // Filtrage
  const categoriesUniques = ['Toutes', ...Array.from(new Set(produits.map(p => p.categorie).filter(Boolean)))];
  const produitsFiltres = produits.filter((p) => {
    const matchSearch = p.nom.toLowerCase().includes(recherche.toLowerCase());
    const matchCat = categorieActive === 'Toutes' || p.categorie === categorieActive;
    return matchSearch && matchCat;
  });

  return (
    <main className={`min-h-screen pb-24 ${cssTheme.fondPage} ${cssTheme.textePage} transition-colors duration-500`}>
      
      {/* BANNIÈRE & LOGO */}
      <div className="relative h-48 md:h-64 bg-gray-100">
        {vendeur.banner_url && (
          <Image
            src={vendeur.banner_url}
            alt={`Bannière de ${vendeur.nom_boutique}`}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
          <div className="w-24 h-24 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden">
            {vendeur.logo_url ? (
              <Image
                src={vendeur.logo_url}
                alt={`Logo de ${vendeur.nom_boutique}`}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-black text-white font-bold text-2xl">
                {vendeur.nom_boutique[0]}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* INFOS BOUTIQUE */}
      <div className="mt-14 text-center px-4 max-w-xl mx-auto mb-8">
        <h1 className={`text-2xl ${cssTheme.typoTitre}`}>{vendeur.nom_boutique}</h1>
        {vendeur.description && <p className={`mt-2 text-sm leading-relaxed ${cssTheme.texteSecondaire}`}>{vendeur.description}</p>}
      </div>

      {/* BARRE DE RECHERCHE & FILTRES */}
      <div className="max-w-md mx-auto px-4 sticky top-0 z-10 py-4 space-y-4">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Rechercher..." 
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className={`w-full bg-white/80 backdrop-blur-md border border-gray-200 rounded-full py-3 pl-10 pr-4 text-sm outline-none focus:border-black`}
          />
          <svg className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categoriesUniques.map((cat) => (
            <button
              key={cat as string}
              onClick={() => setCategorieActive(cat as string)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                categorieActive === cat ? 'bg-black text-white' : 'bg-gray-100 text-gray-400'
              }`}
            >
              {cat as string}
            </button>
          ))}
        </div>
      </div>

      {/* GRILLE D'ARTICLES AVEC NOTIFICATION "NOUVEAU" */}
      <div className="max-w-md mx-auto px-4 mt-6 space-y-8">
        {produitsFiltres.map((produit) => (
          <article key={produit.id} className={`group overflow-hidden ${cssTheme.carte} ${cssTheme.arrondi} p-2 relative`}>
            
            <Link href={`/${slug}/${produit.id}`} className="block relative">
              <div className="relative w-full aspect-square mb-4">
                <Image
                  src={produit.image_url}
                  alt={produit.nom}
                  fill
                  className={`object-cover ${cssTheme.arrondi}`}
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              </div>

              {/* BADGE DE NOTIFICATION NOUVEAU PRODUIT */}
              {estNouveau(produit.date_ajout) && (
                <span className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-xl animate-pulse">
                  Nouveau 🔥
                </span>
              )}

              {produit.categorie && (
                <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest">
                  {produit.categorie}
                </span>
              )}
            </Link>
            
            <div className="flex justify-between items-start px-4 pb-2">
              <div>
                <h2 className={`text-lg leading-tight ${cssTheme.typoTitre}`}>{produit.nom}</h2>
                <p className={`font-bold text-sm ${cssTheme.texteSecondaire}`}>{produit.prix.toLocaleString()} FCFA</p>
              </div>
              
              <Link 
                href={`/${slug}/${produit.id}`}
                className={`px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${cssTheme.arrondi} ${
                  produit.stock > 0 ? 'text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
                style={produit.stock > 0 ? { backgroundColor: vendeur.theme_color || '#000000' } : {}}
              >
                {produit.stock > 0 ? "Détails" : "Épuisé"}
              </Link>
            </div>
          </article>
        ))}
      </div>

      <PanierFlottant />
    </main>
  );
}