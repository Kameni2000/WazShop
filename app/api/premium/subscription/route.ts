import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function GET(_request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !stripeSecretKey) {
    return NextResponse.json(
      { error: 'Configuration manquante pour Supabase ou Stripe.' },
      { status: 500 }
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        cookieStore.set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions) {
        cookieStore.delete({ name, ...options });
      },
    },
  });

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Utilisateur non authentifié.' }, { status: 401 });
  }

  const stripe = new Stripe(stripeSecretKey, { apiVersion: '2023-10-16' });

  try {
    // Récupérer les sessions de paiement réussies pour cet utilisateur
    const sessions = await stripe.checkout.sessions.list({
      limit: 10,
    });

    // Filtrer les sessions payées et pour cet utilisateur
    const paidSessions = sessions.data.filter(session => 
      session.payment_status === 'paid' && 
      session.metadata?.user_id === user.id
    );

    const abonnement = {
      statut: 'gratuit' as 'gratuit' | 'premium',
      date_abonnement: null as string | null,
      paiements: [] as any[],
    };

    if (paidSessions.length > 0) {
      abonnement.statut = 'premium';
      abonnement.date_abonnement = new Date(paidSessions[0].created * 1000).toISOString(); // Convertir en string ISO

      abonnement.paiements = paidSessions.map(session => ({
        id: session.id,
        montant: session.amount_total ? session.amount_total / 100 : 0, // Convertir en euros
        date: session.created * 1000,
        statut: session.payment_status,
      }));
    }

    return NextResponse.json(abonnement);
  } catch (error: any) {
    console.error('Erreur récupération abonnement:', error);
    return NextResponse.json(
      { error: error?.message ?? 'Impossible de récupérer les informations d\'abonnement.' },
      { status: 500 }
    );
  }
}