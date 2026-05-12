"use client";

import { useState } from 'react';

export default function BoutonImage({ surImageAjoutee }: { surImageAjoutee: (url: string) => void }) {
  const [chargement, setChargement] = useState(false);

  const gererAjoutImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fichier = e.target.files?.[0];
    if (!fichier) return;

    setChargement(true);

    const formData = new FormData();
    formData.append("file", fichier);
    // Remplace par le nom de ton preset créé à l'étape 1
    formData.append("upload_preset", "wazshop_images"); 

    try {
      const reponse = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const donnees = await reponse.json();
      surImageAjoutee(donnees.secure_url); // On renvoie l'URL de l'image à la page principale
    } catch (erreur) {
      console.error("Erreur lors de l'ajout de l'image", erreur);
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer">
      <input
        type="file"
        accept="image/*"
        onChange={gererAjoutImage}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={chargement}
      />
      <span className="text-sm text-gray-500 font-medium">
        {chargement ? "Chargement en cours..." : "Cliquez pour ajouter une image"}
      </span>
    </div>
  );
}