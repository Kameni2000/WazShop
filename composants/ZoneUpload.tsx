"use client";

import React, { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';

interface ZoneUploadProps {
  imagesExistantes: string[];
  surImagesChangees: (urls: string[]) => void;
  maxImages?: number;
}

export default function ZoneUpload({ imagesExistantes, surImagesChangees, maxImages = 4 }: ZoneUploadProps) {
  const [enChargement, setEnChargement] = useState(false);
  const [estSurvole, setEstSurvole] = useState(false);

  // Remplace ces valeurs par tes infos Cloudinary
  const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dtvjd5vrn/image/upload";
  const UPLOAD_PRESET = "wazshop_images";

  const gererFichiers = async (fichiers: FileList | File[]) => {
    if (imagesExistantes.length + fichiers.length > maxImages) {
      alert(`Vous ne pouvez mettre que ${maxImages} images maximum.`);
      return;
    }

    setEnChargement(true);
    const nouvellesUrls = [...imagesExistantes];

    for (let i = 0; i < fichiers.length; i++) {
      const fichier = fichiers[i];

      // 1. COMPRESSION AUTOMATIQUE
      const optionsCompression = {
        maxSizeMB: 0.5, // Réduit à 500ko maximum
        maxWidthOrHeight: 1080, // Dimension max (Idéal pour mobile/Insta)
        useWebWorker: true
      };

      try {
        const fichierCompresse = await imageCompression(fichier, optionsCompression);

        // 2. UPLOAD VERS CLOUDINARY
        const formData = new FormData();
        formData.append("file", fichierCompresse);
        formData.append("upload_preset", UPLOAD_PRESET);

        const res = await fetch(CLOUDINARY_URL, { method: "POST", body: formData });
        const data = await res.json();
        
        if (data.secure_url) {
          nouvellesUrls.push(data.secure_url);
        }
      } catch (error) {
        console.error("Erreur d'upload :", error);
      }
    }

    surImagesChangees(nouvellesUrls);
    setEnChargement(false);
  };

  // Gestion du Glisser-Déposer (Drag & Drop)
  const surDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setEstSurvole(true);
  }, []);

  const surDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setEstSurvole(false);
  }, []);

  const surDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setEstSurvole(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      gererFichiers(e.dataTransfer.files);
    }
  }, [imagesExistantes]);

  const supprimerImage = (index: number) => {
    const copie = [...imagesExistantes];
    copie.splice(index, 1);
    surImagesChangees(copie);
  };

  return (
    <div className="space-y-4">
      
      {/* ZONE DE GLISSER-DÉPOSER */}
      {imagesExistantes.length < maxImages && (
        <div 
          onDragOver={surDragOver}
          onDragLeave={surDragLeave}
          onDrop={surDrop}
          className={`relative border-2 border-dashed rounded-[2rem] p-8 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[160px] ${
            estSurvole ? 'border-black bg-gray-50 scale-[1.02]' : 'border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300'
          }`}
        >
          <input 
            type="file" 
            multiple 
            accept="image/*"
            onChange={(e) => e.target.files && gererFichiers(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          
          <div className="pointer-events-none">
            {enChargement ? (
              <span className="text-xs font-black uppercase tracking-widest text-gray-500 animate-pulse">Compression...</span>
            ) : (
              <>
                <svg className="w-8 h-8 text-gray-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <p className="text-sm font-bold text-gray-900">Glissez vos images ici</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">ou cliquez pour parcourir</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* APERÇU DES IMAGES (Mini-galerie) */}
      {imagesExistantes.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {imagesExistantes.map((url, index) => (
            <div key={index} className="relative aspect-square rounded-2xl overflow-hidden shadow-sm group border border-gray-100">
              <img src={url} alt={`Aperçu ${index}`} className="w-full h-full object-cover" />
              {index === 0 && (
                <span className="absolute bottom-2 left-2 bg-black text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md">Principale</span>
              )}
              <button 
                type="button" 
                onClick={() => supprimerImage(index)}
                className="absolute top-2 right-2 bg-red-500 text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">{imagesExistantes.length} / {maxImages} images</p>
    </div>
  );
}