import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !stripeSecretKey) {
    return NextResponse.json(
      { error: 'Configuration manquante pour Supabase ou Stripe.' },
      { status: 500 }
    );
  }

  const { sessionId } = await request.json();
  if (!sessionId) {
    return NextResponse.json({ error: 'Session Stripe manquante.' }, { status: 400 });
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
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Paiement non encore confirmé.' }, { status: 400 });
    }

    const sessionUserId = session.metadata?.user_id;
    if (!sessionUserId || sessionUserId !== user.id) {
      return NextResponse.json({ error: 'Session de paiement invalide.' }, { status: 403 });
    }

    const { error } = await supabase
      .from('vendeurs')
      .update({ plan: 'premium', date_abonnement: new Date().toISOString() })
      .eq('id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ status: 'ok' });
  } catch (error: any) {
    console.error('Erreur confirmation Stripe:', error);
    return NextResponse.json(
      { error: error?.message ?? 'Impossible de confirmer le paiement.' },
      { status: 500 }
    );
  }
}
