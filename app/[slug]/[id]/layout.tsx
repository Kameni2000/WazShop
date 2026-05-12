import { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function generateMetadata({ params }: { params: Promise<{ slug: string, id: string }> }): Promise<Metadata> {
  const { slug, id } = await params;
  
  // On récupère le produit
  const { data: produit } = await supabase
    .from('produits')
    .select('nom, description, prix, image_url, vendeurs(nom_boutique)')
    .eq('id', id)
    .single();

  if (!produit) {
    return { title: 'Article introuvable' };
  }

  // @ts-expect-error : Supabase retourne une jointure, on simplifie l'accès
  const nomBoutique = produit.vendeurs?.nom_boutique || "WazShop";
  const descriptionSEO = produit.description 
    ? `${produit.prix.toLocaleString()} FCFA - ${produit.description.substring(0, 150)}...` 
    : `Commandez ${produit.nom} pour ${produit.prix.toLocaleString()} FCFA directement sur WhatsApp.`;

  return {
    title: `${produit.nom} | ${nomBoutique}`,
    description: descriptionSEO,
    openGraph: {
      title: `${produit.nom} - ${produit.prix.toLocaleString()} FCFA`,
      description: descriptionSEO,
      url: `https://ton-domaine.com/${slug}/${id}`,
      siteName: nomBoutique,
      images: [
        {
          url: produit.image_url,
          width: 800,
          height: 800,
          alt: produit.nom,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${produit.nom} - ${produit.prix.toLocaleString()} FCFA`,
      description: descriptionSEO,
      images: [produit.image_url],
    },
  };
}

export default function ProduitLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}