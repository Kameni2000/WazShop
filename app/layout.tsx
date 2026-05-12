import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FournisseurPanier } from "./contexte/PanierContext";
import { FournisseurFavoris } from "./contexte/FavorisContext";
import { FournisseurLangue } from "./contexte/LangueContext";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WazShop | Vendez sur WhatsApp",
  description: "Créez votre boutique en ligne en quelques minutes et recevez vos commandes directement sur WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <FournisseurPanier>
            <FournisseurFavoris>
            <FournisseurLangue> 
              {children}
            </FournisseurLangue>
            </FournisseurFavoris>
          </FournisseurPanier>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}