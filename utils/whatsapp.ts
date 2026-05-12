export const genererLienWhatsApp = (telephone: string, nomProduit: string, prix: number) => {
  // 1. Nettoyer le numéro (on enlève les espaces, tirets et signes + pour conserver uniquement les chiffres)
  const numeroPropre = telephone.replace(/[^0-9]/g, '');
  
  // 2. Formater le prix avec des espaces simples (compatible WhatsApp et tests)
  const prixFormate = `${prix.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;

  // 3. Rédiger le message parfait
  const message = `Bonjour, je veux commander l'article suivant :\n\n🛍️ ${nomProduit}\n💰 ${prixFormate}\n\nEst-il toujours disponible ?`;
  
  // 4. Transformer le texte en format lisible par un lien web (remplace les espaces par %20)
  const messageEncode = encodeURIComponent(message);
  
  // 5. Générer le lien final vers l'API WhatsApp
  return `https://wa.me/${numeroPropre}?text=${messageEncode}`;
};

export const genererLienWhatsAppPanier = (telephone: string, articles: any[], total: number) => {
  const numeroPropre = telephone.replace(/[^0-9]/g, '');
  
  let message = `Bonjour, je souhaite passer une commande :\n\n`;
  
  articles.forEach((art) => {
    const prixArticle = `${(art.prix * art.quantite).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
    message += `▪️ ${art.quantite}x ${art.nom} (${prixArticle})\n`;
  });
  
  const totalFormate = `${total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
  message += `\n💰 Total : ${totalFormate}\n\nCette commande est-elle possible ?`;
  
  return `https://wa.me/${numeroPropre}?text=${encodeURIComponent(message)}`;
};