"use client";

import { useState, useEffect, useCallback } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface VendeurAdmin {
  id: string;
  nom_boutique: string;
  slug: string;
  telephone: string;
  plan: string;
  visites: number;
  commandes_recues: number;
  is_admin: boolean;
  date_creation: string; // Assure-toi d'avoir un created_at dans ta table
}

export default function AdminDashboard() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [estAdmin, setEstAdmin] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [vendeurs, setVendeurs] = useState<VendeurAdmin[]>([]);
  
  // Statistiques Globales
  const [stats, setStats] = useState({
    totalBoutiques: 0,
    totalPremium: 0,
    visitesGlobales: 0,
    totalCommandes: 0
  });

  const chargerDonneesGlobales = useCallback(async () => {
    const { data: tousLesVendeurs } = await supabase
      .from('vendeurs')
      .select('*')
      .order('id', { ascending: false }); // Les plus récents en premier

    if (tousLesVendeurs) {
      setVendeurs(tousLesVendeurs);
      
      // Calcul des stats globales
      setStats({
        totalBoutiques: tousLesVendeurs.length,
        totalPremium: tousLesVendeurs.filter(v => v.plan === 'premium').length,
        visitesGlobales: tousLesVendeurs.reduce((acc, v) => acc + (v.visites || 0), 0),
        totalCommandes: tousLesVendeurs.reduce((acc, v) => acc + (v.commandes_recues || 0), 0)
      });
    }
    setChargement(false);
  }, [supabase]);

  useEffect(() => {
    const verifierAdminEtCharger = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { 
        setTimeout(() => router.push('/connexion'), 0);
        return; 
      }

      // Vérification du rôle admin
      const { data: monProfil } = await supabase.from('vendeurs').select('is_admin').eq('id', user.id).single();
      
      if (!monProfil?.is_admin) {
        setTimeout(() => router.push('/tableau-de-bord'), 0); // Redirection si ce n'est pas le boss
        return;
      }
      
      setEstAdmin(true);
      chargerDonneesGlobales();
    };

    verifierAdminEtCharger();
  }, [router, supabase, chargerDonneesGlobales]);

  // --- ACTIONS ADMIN ---

  const changerPlan = async (vendeurId: string, planActuel: string) => {
    const nouveauPlan = planActuel === 'premium' ? 'gratuit' : 'premium';
    const { error } = await supabase.from('vendeurs').update({ plan: nouveauPlan }).eq('id', vendeurId);
    if (!error) chargerDonneesGlobales(); // Rafraîchir l'affichage
  };

  const supprimerBoutique = async (vendeurId: string, nomBoutique: string) => {
    if (!confirm(`DANGER : Voulez-vous vraiment supprimer définitivement la boutique "${nomBoutique}" ?`)) return;
    
    // Supprime le profil public (Les produits associés seront supprimés si tu as configuré "ON DELETE CASCADE" dans Supabase)
    const { error } = await supabase.from('vendeurs').delete().eq('id', vendeurId);
    if (!error) {
      alert("Boutique supprimée avec succès.");
      chargerDonneesGlobales();
    } else {
      alert("Erreur lors de la suppression.");
    }
  };

  if (chargement) return <div className="min-h-screen flex items-center justify-center bg-black text-white font-black tracking-widest uppercase">Initialisation Admin...</div>;
  if (!estAdmin) return null;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-20">
      
      {/* EN-TÊTE ADMIN */}
      <header className="bg-black text-white py-6 px-6 mb-10 shadow-xl">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tighter">WazShop. <span className="text-gray-400 font-light">Admin</span></h1>
          </div>
          <Link href="/tableau-de-bord" className="text-xs font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors">
            Mon espace vendeur ↗
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 space-y-12">
        
        {/* SECTION 1 : STATISTIQUES GLOBALES */}
        <section>
          <h2 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">Vue d&apos;ensemble</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Total Boutiques</span>
              <span className="text-4xl font-black text-gray-900">{stats.totalBoutiques}</span>
            </div>
            <div className="bg-gradient-to-br from-[#FFD700] to-[#FDB931] p-8 rounded-[2rem] shadow-sm flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/60 mb-2">Comptes Premium</span>
              <span className="text-4xl font-black text-black">{stats.totalPremium}</span>
            </div>
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Visites Générées</span>
              <span className="text-4xl font-black text-gray-900">{stats.visitesGlobales.toLocaleString()}</span>
            </div>
            <div className="bg-black p-8 rounded-[2rem] shadow-sm flex flex-col items-center justify-center text-white">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Total Commandes</span>
              <span className="text-4xl font-black">{stats.totalCommandes.toLocaleString()}</span>
            </div>
          </div>
        </section>

        {/* SECTION 2 : GESTION DES UTILISATEURS */}
        <section>
          <h2 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">Gestion des Vendeurs</h2>
          
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Boutique</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Contact</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Performances</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Abonnement</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vendeurs.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50/50 transition-colors">
                      
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 overflow-hidden">
                            {v.slug[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-black text-gray-900">{v.nom_boutique}</p>
                            <a href={`/${v.slug}`} target="_blank" className="text-xs font-bold text-blue-500 hover:underline">wazshop.com/{v.slug}</a>
                          </div>
                        </div>
                      </td>

                      <td className="p-6">
                        <p className="text-sm font-bold text-gray-600">{v.telephone}</p>
                      </td>

                      <td className="p-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-gray-500"><span className="text-gray-900">{v.visites || 0}</span> vues</span>
                          <span className="text-xs font-bold text-gray-500"><span className="text-black">{v.commandes_recues || 0}</span> cmds</span>
                        </div>
                      </td>

                      <td className="p-6">
                        <button 
                          onClick={() => changerPlan(v.id, v.plan || 'gratuit')}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-transform active:scale-95 ${
                            v.plan === 'premium' ? 'bg-[#FFD700] text-black shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                        >
                          {v.plan === 'premium' ? 'Premium' : 'Gratuit'}
                        </button>
                      </td>

                      <td className="p-6 text-right">
                        {!v.is_admin && (
                          <button 
                            onClick={() => supprimerBoutique(v.id, v.nom_boutique)}
                            className="bg-white border border-red-100 text-red-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-colors"
                          >
                            Bannir
                          </button>
                        )}
                        {v.is_admin && <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Admin</span>}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}