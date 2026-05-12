import { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';

// On utilise le client standard ici car nous sommes côté serveur (Server Component)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  
  const { data: vendeur } = await supabase
    .from('vendeurs')
    .select('nom_boutique, description, banner_url, logo_url')
    .eq('slug', slug)
    .single();

  if (!vendeur) {
    return {
      title: 'Boutique introuvable | WazShop',
    };
  }

  // L'image qui s'affichera sur WhatsApp/Facebook
  const imagePreview = vendeur.banner_url || vendeur.logo_url || 'https://ton-domaine.com/default-preview.png';

  return {
    title: `${vendeur.nom_boutique} | Vitrine WazShop`,
    description: vendeur.description || `Découvrez les articles exclusifs de la boutique ${vendeur.nom_boutique}. Commandez directement sur WhatsApp.`,
    openGraph: {
      title: vendeur.nom_boutique,
      description: vendeur.description || `Découvrez notre boutique en ligne.`,
      url: `https://ton-domaine.com/${slug}`,
      siteName: 'WazShop',
      images: [
        {
          url: imagePreview,
          width: 1200,
          height: 630,
          alt: `Bannière de ${vendeur.nom_boutique}`,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: vendeur.nom_boutique,
      description: vendeur.description || `Découvrez notre boutique.`,
      images: [imagePreview],
    },
  };
}

export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}