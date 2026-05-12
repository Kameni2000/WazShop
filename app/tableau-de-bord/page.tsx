"use client";

import React, { useState, useEffect, useCallback } from 'react';
import BoutonImage from '@/composants/BoutonImage';
import ZoneUpload from '@/composants/ZoneUpload';
import ModalPartage from '@/composants/ModalPartage';
import ThemeToggle from '@/composants/ThemeToggle';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';

interface Produit {
  id: string;
  nom: string;
  prix: number;
  image_url: string;
  galerie?: string[];
  categorie: string;
  stock: number;
  description: string;
}

interface Vendeur {
  id: string;
  nom_boutique: string;
  slug: string;
  telephone: string;
  description?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  theme?: string;
  plan?: string;
  visites?: number;
  clics_whatsapp?: number;
  commandes_recues?: number;
  date_abonnement?: string;
}

export default function TableauDeBord() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  
  const [utilisateurConnecte, setUtilisateurConnecte] = useState<any>(null);
  const [profilVendeur, setProfilVendeur] = useState<Vendeur | null>(null);
  const [chargementInitial, setChargementInitial] = useState(true);

  // --- ÉTATS : UI & NOTIFS ---
  const [modalPartageOuvert, setModalPartageOuvert] = useState(false);
  const [afficherModalPremium, setAfficherModalPremium] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [chargementIA, setChargementIA] = useState<string | null>(null);
  const [enChargementAffiche, setEnChargementAffiche] = useState(false);
  const [enCheckoutPremium, setEnCheckoutPremium] = useState(false);
  const [enConfirmationPremium, setEnConfirmationPremium] = useState(false);
  const [infosAbonnement, setInfosAbonnement] = useState<any>(null);

  // --- ÉTATS : FORMULAIRE ---
  const [produitEnEdition, setProduitEnEdition] = useState<string | null>(null);
  const [nom, setNom] = useState('');
  const [prix, setPrix] = useState('');
  const [description, setDescription] = useState('');
  const [categorie, setCategorie] = useState('');
  const [stock, setStock] = useState('1');
  const [imagesGalerie, setImagesGalerie] = useState<string[]>([]);
  const [themeChoisi, setThemeChoisi] = useState('minimal');
  const [enChargement, setEnChargement] = useState(false);
  const [produits, setProduits] = useState<Produit[]>([]);

  // --- ÉTATS : ONBOARDING ---
  const [nomBoutique, setNomBoutique] = useState('');
  const [slug, setSlug] = useState('');
  const [telephone, setTelephone] = useState('');
  const [descBoutique, setDescBoutique] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [enChargementBoutique, setEnChargementBoutique] = useState(false);

  const chargerProduits = useCallback(async (userId: string) => {
    const { data } = await supabase.from('produits').select('*').eq('vendeur_id', userId).order('date_ajout', { ascending: false });
    if (data) setProduits(data);
  }, [supabase]);

  const chargerInfosAbonnement = useCallback(async () => {
    try {
      const res = await fetch('/api/premium/subscription');
      if (res.ok) {
        const data = await res.json();
        setInfosAbonnement(data);
      }
    } catch (error) {
      console.error('Erreur chargement abonnement:', error);
    }
  }, []);

  useEffect(() => {
    const verifierStatut = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { 
        setTimeout(() => router.push('/connexion'), 0);
        return; 
      }
      setUtilisateurConnecte(user);

      const { data: vendeur } = await supabase.from('vendeurs').select('*').eq('id', user.id).single();
      if (vendeur) {
        setProfilVendeur(vendeur);
        setThemeChoisi(vendeur.theme || 'minimal');
        chargerProduits(user.id);
      }
      setChargementInitial(false);
    };
    verifierStatut();
    chargerInfosAbonnement();
  }, [router, supabase, chargerProduits, chargerInfosAbonnement]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    const cancelled = params.get('checkout_cancelled');

    if (sessionId) {
      const confirmer = async () => {
        await confirmerPremium(sessionId);
        router.replace('/tableau-de-bord');
      };
      confirmer();
      return;
    }

    if (cancelled) {
      setNotification('Paiement annulé.');
      setTimeout(() => setNotification(null), 3000);
      router.replace('/tableau-de-bord');
    }
  }, [router]);

  // --- ACTIONS IA ---
  const demanderIA = async (action: string) => {
    if (!nom) { setNotification("⚠️ Nom requis pour l'IA"); setTimeout(() => setNotification(null), 3000); return; }
    setChargementIA(action);
    try {
      const res = await fetch('/api/ia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, donnees: { titre: nom } })
      });
      const data = await res.json();
      if (data.resultat) {
        if (action === 'ameliorer_titre') setNom(data.resultat);
        if (action === 'generer_description') setDescription(data.resultat);
        setNotification("✨ IA appliquée !");
      }
    } catch {
      setNotification("❌ Erreur IA");
    }
    setChargementIA(null);
    setTimeout(() => setNotification(null), 3000);
  };

  const creerAfficheMagique = async () => {
    if (!nom) { setNotification("⚠️ Nom du produit requis"); setTimeout(() => setNotification(null), 3000); return; }
    setEnChargementAffiche(true);
    setNotification("✨ L'IA génère votre affiche...");
    try {
      const resPrompt = await fetch('/api/ia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'creer_prompt_affiche', donnees: { titre: nom } }) });
      const dataPrompt = await resPrompt.json();
      const resImage = await fetch('/api/generer-image', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: dataPrompt.resultat }) });
      const dataImage = await resImage.json();
      if (dataImage.url) { setImagesGalerie(prev => [...prev, dataImage.url]); setNotification("🎨 Affiche ajoutée !"); }
    } catch {
      setNotification("❌ Erreur visuelle");
    }
    setEnChargementAffiche(false);
    setTimeout(() => setNotification(null), 3000);
  };

  const souscrirePremium = async () => {
    if (!utilisateurConnecte) {
      setNotification("⚠️ Veuillez vous reconnecter.");
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    setEnCheckoutPremium(true);
    try {
      const res = await fetch('/api/premium/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const resultat = await res.json();
      if (!res.ok || !resultat.url) {
        throw new Error(resultat.error || 'Échec de la redirection de paiement');
      }

      window.location.href = resultat.url;
    } catch (error) {
      setNotification(`❌ Erreur : ${error instanceof Error ? error.message : 'Impossible de lancer le paiement'}`);
      setEnCheckoutPremium(false);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const confirmerPremium = async (sessionId: string) => {
    setEnConfirmationPremium(true);
    try {
      const res = await fetch('/api/premium/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });

      const resultat = await res.json();
      if (!res.ok) {
        throw new Error(resultat.error || 'Confirmation du paiement impossible');
      }

      setProfilVendeur((prev) => prev ? { ...prev, plan: 'premium' } : prev);
      setNotification('🎉 Paiement réussi — votre boutique est maintenant Premium !');
      // Recharger les informations d'abonnement
      await chargerInfosAbonnement();
    } catch (error) {
      setNotification(`❌ Erreur : ${error instanceof Error ? error.message : 'Échec de la confirmation du paiement'}`);
    } finally {
      setEnConfirmationPremium(false);
      setAfficherModalPremium(false);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // --- ACTIONS BOUTIQUE & THÈMES ---
  const creerProfilBoutique = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnChargementBoutique(true);
    const slugPropre = slug.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const nouveauProfil = { id: utilisateurConnecte.id, nom_boutique: nomBoutique, slug: slugPropre, telephone, description: descBoutique, logo_url: logoUrl, banner_url: bannerUrl, theme: 'minimal', plan: 'gratuit' };
    const { error } = await supabase.from('vendeurs').insert([nouveauProfil]);
    if (error) alert("Erreur : Ce lien est peut-être déjà pris.");
    else setProfilVendeur(nouveauProfil);
    setEnChargementBoutique(false);
  };

  const sauvegarderTheme = async (nouveauTheme: string) => {
    if (!profilVendeur) return;
    setThemeChoisi(nouveauTheme);
    await supabase.from('vendeurs').update({ theme: nouveauTheme }).eq('id', profilVendeur.id);
    setNotification("🎨 Thème mis à jour !");
    setTimeout(() => setNotification(null), 3000);
  };

  // --- ACTIONS PRODUITS ---
  const soumettreProduit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || !prix || imagesGalerie.length === 0 || !profilVendeur) return;
    const estGratuit = profilVendeur.plan === 'gratuit' || !profilVendeur.plan;
    if (estGratuit && produits.length >= 5 && !produitEnEdition) { setAfficherModalPremium(true); return; }
    setEnChargement(true);
    const payload = { nom, prix: parseFloat(prix), description, categorie, stock: parseInt(stock), image_url: imagesGalerie[0], galerie: imagesGalerie.slice(1), vendeur_id: profilVendeur.id };
    if (produitEnEdition) { await supabase.from('produits').update(payload).eq('id', produitEnEdition); setNotification("✅ Modifié !"); }
    else { await supabase.from('produits').insert([payload]); setNotification("✅ Publié !"); }
    setNom(''); setPrix(''); setDescription(''); setCategorie(''); setStock('1'); setImagesGalerie([]); setProduitEnEdition(null);
    chargerProduits(profilVendeur.id);
    setEnChargement(false);
    setTimeout(() => setNotification(null), 3000);
  };

  const preparerModification = (p: Produit) => {
    setProduitEnEdition(p.id); setNom(p.nom); setPrix(p.prix.toString()); setDescription(p.description || ''); setCategorie(p.categorie || ''); setStock(p.stock.toString());
    setImagesGalerie([p.image_url, ...(p.galerie || [])]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const supprimerProduit = async (id: string) => {
    if (!confirm("Supprimer cet article ?")) return;
    await supabase.from('produits').delete().eq('id', id);
    if (profilVendeur) chargerProduits(profilVendeur.id);
    setNotification("🗑️ Supprimé");
    setTimeout(() => setNotification(null), 3000);
  };

  if (chargementInitial) return <div className="h-screen flex items-center justify-center font-black text-gray-300 uppercase">WAZSHOP...</div>;

  // --- VUE ONBOARDING ---
  if (!profilVendeur) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 font-sans">
        <div className="max-w-2xl mx-auto bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h2 className="text-3xl font-black mb-10 text-center uppercase tracking-tighter">Ma Boutique</h2>
          <form onSubmit={creerProfilBoutique} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <input type="text" placeholder="Nom de boutique" required value={nomBoutique} onChange={(e) => setNomBoutique(e.target.value)} className="w-full border-b-2 py-2 outline-none focus:border-black" />
              <input type="text" placeholder="Slug (ex: ma-boutique)" required value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full border-b-2 py-2 outline-none focus:border-black" />
            </div>
            <input type="tel" placeholder="WhatsApp (ex: +237...)" required value={telephone} onChange={(e) => setTelephone(e.target.value)} className="w-full border-b-2 py-2 outline-none" />
            <textarea placeholder="Description" value={descBoutique} onChange={(e) => setDescBoutique(e.target.value)} className="w-full border-2 rounded-2xl p-4 h-24" />
            <div className="grid grid-cols-2 gap-4">
              <BoutonImage surImageAjoutee={(url) => setLogoUrl(url)} />
              <BoutonImage surImageAjoutee={(url) => setBannerUrl(url)} />
            </div>
            <button type="submit" disabled={enChargementBoutique} className="w-full bg-black text-white py-5 rounded-[1.5rem] font-black uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed">
              {enChargementBoutique ? 'Chargement...' : 'Lancer ma boutique'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const estGratuit = profilVendeur?.plan === 'gratuit' || !profilVendeur?.plan;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white font-sans pb-20">
      
      {/* HEADER PREMIUM STYLE */}
      <header className="px-8 py-6 flex justify-between items-center border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-40">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">{profilVendeur.nom_boutique}</h1>
          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${estGratuit ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500' : 'bg-amber-400 text-black'}`}>
            {estGratuit ? 'Gratuit' : 'Premium'}
          </span>
        </div>
        <div className="flex gap-4 items-center">
          <ThemeToggle />
          <a href={`/${profilVendeur.slug}`} target="_blank" className="hidden md:block text-[10px] font-black uppercase border-b-2 border-black dark:border-white">Ma Vitrine ↗</a>
          <button onClick={() => setModalPartageOuvert(true)} className="bg-black dark:bg-white text-white dark:text-black px-8 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">Partager</button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-6 mt-10 space-y-16">
        
        {/* STATS GLOBALES */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Visites', val: profilVendeur.visites },
            { label: 'Articles', val: produits.length },
            { label: 'Clics WA', val: profilVendeur.clics_whatsapp },
            { label: 'Ventes', val: profilVendeur.commandes_recues, dark: true }
          ].map((s, i) => (
            <div key={i} className={`p-6 rounded-[2rem] text-center border ${s.dark ? 'bg-black dark:bg-gray-800 text-white' : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700'}`}>
              <span className={`text-[9px] font-black uppercase tracking-widest block mb-1 ${s.dark ? 'text-gray-500' : 'text-gray-400'}`}>{s.label}</span>
              <span className="text-3xl font-black">{(s.val || 0).toLocaleString()}</span>
            </div>
          ))}
        </section>

        {/* ABONNEMENT & STATUT PREMIUM */}
        <section className="bg-white dark:bg-gray-800 p-10 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-xl font-black uppercase tracking-tighter mb-2">Abonnement</h3>
              <div className="flex items-center gap-3">
                <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${infosAbonnement?.statut === 'premium' ? 'bg-amber-400 text-black' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
                  {infosAbonnement?.statut === 'premium' ? 'Premium' : 'Gratuit'}
                </span>
                {infosAbonnement?.date_abonnement && (
                  <span className="text-[9px] font-black uppercase text-gray-400 dark:text-gray-500">
                    Depuis le {new Date(infosAbonnement.date_abonnement).toLocaleDateString('fr-FR')}
                  </span>
                )}
              </div>
            </div>
            {infosAbonnement?.statut !== 'premium' && (
              <button onClick={() => setAfficherModalPremium(true)} className="bg-amber-400 text-black px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">
                Passer Premium
              </button>
            )}
          </div>

          {infosAbonnement?.statut === 'premium' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl">
                <div className="text-[9px] font-black uppercase text-gray-400 dark:text-gray-500 mb-2">Statut</div>
                <div className="text-lg font-black text-green-600 dark:text-green-400">Actif</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl">
                <div className="text-[9px] font-black uppercase text-gray-400 dark:text-gray-500 mb-2">Prochain paiement</div>
                <div className="text-lg font-black">Mensuel</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl">
                <div className="text-[9px] font-black uppercase text-gray-400 dark:text-gray-500 mb-2">Prix</div>
                <div className="text-lg font-black">10€/mois</div>
              </div>
            </div>
          )}

          {infosAbonnement?.statut !== 'premium' && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-6 rounded-2xl border border-amber-200 dark:border-amber-700">
              <h4 className="text-lg font-black uppercase tracking-tighter mb-4">Avantages Premium</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-amber-500">✓</span>
                  <span className="font-bold">Produits illimités</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-500">✓</span>
                  <span className="font-bold">Tous les thèmes</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-500">✓</span>
                  <span className="font-bold">Statistiques avancées</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-amber-500">✓</span>
                  <span className="font-bold">Support prioritaire</span>
                </div>
              </div>
            </div>
          )}

          {infosAbonnement?.statut === 'premium' && infosAbonnement?.paiements?.length > 0 && (
            <div className="mt-8">
              <h4 className="text-lg font-black uppercase tracking-tighter mb-4">Historique des paiements</h4>
              <div className="space-y-3">
                {infosAbonnement.paiements.slice(0, 3).map((paiement: any, index: number) => (
                  <div key={index} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-4 rounded-2xl">
                    <div>
                      <div className="text-sm font-black">{new Date(paiement.date).toLocaleDateString('fr-FR')}</div>
                      <div className="text-[10px] font-bold uppercase text-gray-400 dark:text-gray-500">
                        {paiement.statut === 'paid' ? 'Payé' : 'En attente'}
                      </div>
                    </div>
                    <div className="text-lg font-black">{paiement.montant}€</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </section>

        {/* FORMULAIRE AJOUTER AVEC IA (Design Capture) */}
        <section className="bg-gray-50/50 dark:bg-gray-800/50 rounded-[3rem] p-10 md:p-16 border border-gray-100 dark:border-gray-700 relative">
          <h2 className="text-4xl font-black mb-12 tracking-tight">{produitEnEdition ? "Modifier" : "Ajouter"}</h2>
          
          <form onSubmit={soumettreProduit} className="space-y-10">
            <div className="relative">
              <div className="flex justify-between items-end mb-1">
                <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-widest ml-1">Nom du produit</label>
                <button type="button" onClick={() => demanderIA('ameliorer_titre')} className="text-[9px] font-black text-amber-500 uppercase tracking-widest hover:underline">
                   {chargementIA === 'ameliorer_titre' ? '...' : '✨ Optimiser IA'}
                </button>
              </div>
              <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} required className="w-full bg-transparent border-b-2 border-black dark:border-white py-2 text-lg font-bold outline-none" />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="relative">
                <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-widest ml-1 block mb-2">Prix (FCFA)</label>
                <input type="number" value={prix} onChange={(e) => setPrix(e.target.value)} required className="w-full bg-transparent border-b-2 border-black dark:border-white py-2 text-lg font-bold outline-none" />
              </div>
              <div className="relative">
                <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-widest ml-1 block mb-2">Stock</label>
                <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full bg-transparent border-b-2 border-black dark:border-white py-2 text-lg font-bold outline-none" />
              </div>
            </div>

            <div className="relative">
              <div className="flex justify-between items-end mb-3">
                <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-widest ml-1">Description & Marketing</label>
                <button type="button" onClick={() => demanderIA('generer_description')} className="text-[9px] font-black text-amber-500 uppercase tracking-widest hover:underline">
                  {chargementIA === 'generer_description' ? '...' : '✨ Rédiger IA'}
                </button>
              </div>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border-2 border-black dark:border-white rounded-[1.5rem] p-6 h-48 bg-white dark:bg-gray-900 outline-none" />
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-widest ml-1 block mb-4">Photos (Max 4)</label>
              <ZoneUpload imagesExistantes={imagesGalerie} surImagesChangees={setImagesGalerie} />
              <button type="button" onClick={creerAfficheMagique} disabled={enChargementAffiche} className="mt-4 w-full bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-700 text-amber-950 dark:text-amber-400 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                {enChargementAffiche ? '🎨 Studio IA en action...' : '🎨 Créer une affiche promo IA'}
              </button>
            </div>

            <button type="submit" disabled={enChargement} className="w-full bg-black dark:bg-white text-white dark:text-black py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
              {enChargement ? 'Chargement...' : produitEnEdition ? 'Sauvegarder' : 'Mettre en vente'}
            </button>
          </form>
        </section>

        {/* THÈMES PREMIUM (Sélecteur) */}
        <section className="bg-white dark:bg-gray-800 p-10 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-xl font-black uppercase tracking-tighter mb-8">Ambiance de la boutique</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { id: 'minimal', nom: 'Minimal', bg: 'bg-white dark:bg-gray-900', border: 'border-gray-200 dark:border-gray-600' },
              { id: 'luxe', nom: 'Luxe', bg: 'bg-stone-100 dark:bg-stone-800', border: 'border-stone-300 dark:border-stone-600' },
              { id: 'afro', nom: 'Afro', bg: 'bg-[#FFFBF0] dark:bg-[#2a1a0a]', border: 'border-orange-200 dark:border-orange-700' },
              { id: 'dark', nom: 'Dark', bg: 'bg-zinc-900', border: 'border-zinc-700' },
              { id: 'fashion', nom: 'Fashion', bg: 'bg-rose-50 dark:bg-rose-900/20', border: 'border-rose-200 dark:border-rose-700' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => (t.id !== 'minimal' && estGratuit) ? setAfficherModalPremium(true) : sauvegarderTheme(t.id)}
                className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${themeChoisi === t.id ? 'border-black dark:border-white bg-gray-50 dark:bg-gray-700 scale-105' : 'border-gray-100 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'}`}
              >
                <div className={`w-8 h-8 rounded-full border ${t.border} ${t.bg} mb-2 shadow-inner`}></div>
                <span className="text-[9px] font-black uppercase tracking-widest">{t.nom}</span>
                {t.id !== 'minimal' && estGratuit && <span className="absolute -top-2 -right-2 bg-amber-400 text-[7px] px-2 py-0.5 rounded-full font-black uppercase">Pro</span>}
              </button>
            ))}
          </div>
        </section>

        {/* INVENTAIRE */}
        <section className="pb-20">
          <h3 className="text-[11px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-widest mb-8 px-2">Mon Inventaire ({produits.length})</h3>
          <div className="grid gap-4">
            {produits.map(p => (
              <div key={p.id} className="flex items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm group">
                <img src={p.image_url} className="w-16 h-16 object-cover rounded-2xl" alt="" />
                <div className="flex-1">
                  <p className="font-bold text-sm leading-tight">{p.nom}</p>
                  <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 mt-1 uppercase">{p.prix.toLocaleString()} FCFA</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => preparerModification(p)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-colors">✏️</button>
                  <button onClick={() => supprimerProduit(p.id)} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-red-500 hover:text-white transition-colors">✕</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* NOTIFICATIONS & MODALS */}
      {notification && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-black text-white px-8 py-4 rounded-full shadow-2xl z-50 text-[10px] font-black uppercase tracking-widest animate-fade-in-up">{notification}</div>
      )}
      {afficherModalPremium && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white dark:bg-gray-800 p-10 rounded-[3rem] max-w-sm w-full text-center shadow-2xl relative animate-slide-up">
            <button onClick={() => setAfficherModalPremium(false)} className="absolute top-6 right-6 text-gray-400 dark:text-gray-500 font-bold">✕</button>
            <div className="text-4xl mb-4">⭐</div>
            <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Passez au Premium</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-bold mb-8">Débloquez l&apos;illimité, tous les thèmes et les statistiques avancées.</p>
            <button onClick={souscrirePremium} disabled={enCheckoutPremium || enConfirmationPremium} className="w-full bg-black dark:bg-white text-white dark:text-black py-5 rounded-2xl font-black uppercase shadow-xl active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed">
              {enCheckoutPremium ? 'Redirection...' : enConfirmationPremium ? 'Confirmation...' : 'Souscrire maintenant'}
            </button>
          </div>
        </div>
      )}
      {profilVendeur && <ModalPartage estOuvert={modalPartageOuvert} fermerModal={() => setModalPartageOuvert(false)} urlBoutique={`${window.location.origin}/${profilVendeur.slug}`} nomBoutique={profilVendeur.nom_boutique} logoUrl={profilVendeur.logo_url} />}
    </div>
  );
}