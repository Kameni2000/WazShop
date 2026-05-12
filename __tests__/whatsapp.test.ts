import { genererLienWhatsApp, genererLienWhatsAppPanier } from '@/utils/whatsapp';

describe('WhatsApp Utils', () => {
  describe('genererLienWhatsApp', () => {
    it('generates correct WhatsApp link for single product', () => {
      const result = genererLienWhatsApp('+2250102030405', 'Montre Minimaliste', 15000);

      expect(result).toContain('https://wa.me/2250102030405');
      expect(result).toContain('Bonjour');
      expect(result).toContain('Montre%20Minimaliste');
      expect(result).toContain('15%20000%20FCFA');
    });

    it('cleans phone number', () => {
      const result = genererLienWhatsApp('+225 01-02-03-04-05', 'Test', 1000);

      expect(result).toContain('https://wa.me/2250102030405');
    });
  });

  describe('genererLienWhatsAppPanier', () => {
    it('generates correct WhatsApp link for cart', () => {
      const articles = [
        { nom: 'Produit 1', quantite: 2, prix: 1000 },
        { nom: 'Produit 2', quantite: 1, prix: 2000 },
      ];

      const result = genererLienWhatsAppPanier('+2250102030405', articles, 4000);

      expect(result).toContain('https://wa.me/2250102030405');
      expect(result).toContain('2x%20Produit%201');
      expect(result).toContain('1x%20Produit%202');
      expect(result).toContain('Total%20%3A%204%20000%20FCFA');
    });
  });
});