import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// On initialise OpenAI avec ta clé secrète stockée dans .env.local
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Rate limiting basique (en production, utiliser Redis ou un service dédié)
const rateLimit = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 5; // 5 requêtes par minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const userLimit = rateLimit.get(ip);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimit.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  userLimit.count++;
  return true;
}

export async function POST(request: Request) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Trop de requêtes. Veuillez réessayer dans une minute." },
        { status: 429 }
      );
    }

    const { action, donnees } = await request.json();

    if (!action) {
      return NextResponse.json({ error: "Action manquante" }, { status: 400 });
    }

    // Validation des données selon l'action
    switch (action) {
      case 'creer_prompt_affiche':
        if (!donnees?.titre) {
          return NextResponse.json({ error: "Titre manquant pour la génération d'affiche" }, { status: 400 });
        }
        break;

      case 'ameliorer_titre':
        if (!donnees?.titre) {
          return NextResponse.json({ error: "Titre manquant pour l'amélioration" }, { status: 400 });
        }
        break;

      case 'generer_description':
        if (!donnees?.titre || !donnees?.description) {
          return NextResponse.json({ error: "Titre et description manquants" }, { status: 400 });
        }
        break;

      default:
        return NextResponse.json({ error: "Action non reconnue" }, { status: 400 });
    }

    let prompt = '';
    let response: any;

    switch (action) {
      case 'creer_prompt_affiche':
        prompt = `Crée une affiche promotionnelle attrayante pour ce produit : "${donnees.titre}". L'affiche doit être moderne, colorée, avec un style africain/contemporain. Inclure le nom du produit de manière visible. Format Instagram/WhatsApp optimisé.`;
        break;

      case 'ameliorer_titre':
        prompt = `Améliore ce titre de produit pour qu'il soit plus accrocheur et vendeur : "${donnees.titre}". Garde-le concis mais impactant.`;
        response = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 100,
        });
        const resultatTitre = response.choices[0].message.content?.trim();
        return NextResponse.json({ resultat: resultatTitre });

      case 'generer_description':
        prompt = `Génère une description marketing accrocheuse pour ce produit :
        Titre: "${donnees.titre}"
        Description actuelle: "${donnees.description}"

        La description doit être persuasive, mettre en avant les bénéfices, et inciter à l'achat. Maximum 150 mots.`;
        response = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 200,
        });
        const resultatDescription = response.choices[0].message.content?.trim();
        return NextResponse.json({ resultat: resultatDescription });
    }

    // Génération d'image pour les affiches
    if (action === 'creer_prompt_affiche') {
      response = await openai.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
        quality: "standard",
      });

      const url = response.data[0].url;
      return NextResponse.json({ url });
    }

    return NextResponse.json({ error: 'Action non traitée' }, { status: 400 });
  } catch (error: any) {
    console.error("Erreur OpenAI:", error);

    // Gestion spécifique des erreurs
    if (error?.status === 429) {
      return NextResponse.json(
        { error: "Quota OpenAI dépassé. Veuillez réessayer plus tard." },
        { status: 429 }
      );
    }

    if (error?.status === 401) {
      return NextResponse.json(
        { error: "Configuration API incorrecte." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Erreur lors de la génération IA. Veuillez réessayer." },
      { status: 500 }
    );
  }
}