"use client";

import { QRCodeCanvas } from 'qrcode.react';

interface ModalPartageProps {
  estOuvert: boolean;
  fermerModal: () => void;
  urlBoutique: string;
  nomBoutique: string;
  logoUrl: string | null | undefined;
}

export default function ModalPartage({ estOuvert, fermerModal, urlBoutique, nomBoutique, logoUrl }: ModalPartageProps) {
  const supportePartageNatif = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  if (!estOuvert) return null;

  // --- ACTIONS DE PARTAGE ---

  const telechargerQR = () => {
    const canvas = document.getElementById('qr-code-boutique') as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
      const lienTelechargement = document.createElement('a');
      lienTelechargement.href = pngUrl;
      lienTelechargement.download = `QR_${nomBoutique.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(lienTelechargement);
      lienTelechargement.click();
      document.body.removeChild(lienTelechargement);
    }
  };

  const copierLien = () => {
    navigator.clipboard.writeText(urlBoutique);
    alert("Lien copié et prêt à être partagé !");
  };

  const partageNatif = async () => {
    try {
      await navigator.share({
        title: nomBoutique,
        text: 'Découvrez ma boutique en ligne !',
        url: urlBoutique,
      });
    } catch (err) {
      console.log('Partage annulé ou non supporté', err);
    }
  };

  const partagerSurReseau = (reseau: string) => {
    const messageEncode = encodeURIComponent(`Découvrez ma boutique : ${urlBoutique}`);
    const urlEncodee = encodeURIComponent(urlBoutique);

    if (reseau === 'whatsapp') {
      window.open(`https://wa.me/?text=${messageEncode}`, '_blank');
    } else if (reseau === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${urlEncodee}`, '_blank');
    } else {
      // Instagram et TikTok : Copie du lien + Alerte
      navigator.clipboard.writeText(urlBoutique);
      alert(`Lien copié ! Vous pouvez maintenant le coller dans votre bio ou vos messages ${reseau === 'instagram' ? 'Instagram' : 'TikTok'}.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity">
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 text-center relative shadow-2xl animate-fade-in-up">
        
        <button onClick={fermerModal} className="absolute top-4 right-4 bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-black transition-colors">✕</button>

        <h2 className="text-2xl font-black uppercase tracking-tighter mb-2 text-gray-900">Partager</h2>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">Faites connaître votre vitrine</p>

        {/* LE QR CODE */}
        <div className="flex justify-center mb-6 bg-gray-50 p-6 rounded-[2rem] border border-gray-100 shadow-inner">
          <QRCodeCanvas
            id="qr-code-boutique"
            value={urlBoutique}
            size={160}
            bgColor={"#ffffff"}
            fgColor={"#000000"}
            level={"H"}
            includeMargin={false}
            {...(logoUrl ? { imageSettings: { src: logoUrl, height: 40, width: 40, excavate: true } } : {})}
          />
        </div>

        {/* RÉSEAUX SOCIAUX (Boutons Ronds) */}
        <div className="flex justify-center gap-4 mb-6">
          {/* WhatsApp */}
          <button onClick={() => partagerSurReseau('whatsapp')} className="w-12 h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 16 16">
              <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.364a6.208 6.208 0 0 1-3.179-.876l-.228-.135-2.364.62.63-2.302-.149-.236a6.223 6.223 0 0 1-.951-3.327c-.004-3.439 2.796-6.231 6.235-6.235a6.216 6.216 0 0 1 4.41 1.83 6.22 6.22 0 0 1 1.819 4.407c-.002 3.44-2.8 6.234-6.22 6.234z"/>
              <path d="M11.846 9.773c-.15-.075-.888-.438-1.025-.488-.137-.05-.237-.075-.337.075-.1.15-.387.488-.475.588-.088.1-.175.112-.325.037-.15-.075-.634-.233-1.207-.745-.445-.397-.747-.887-.834-1.037-.087-.15-.009-.231.066-.306.067-.067.15-.175.225-.262.075-.087.1-.15.15-.25.05-.1.025-.187-.012-.262-.037-.075-.337-.812-.462-1.112-.125-.287-.25-.25-.337-.25h-.287c-.1 0-.262.037-.412.2a1.53 1.53 0 0 0-.462 1.137c0 1.05.775 2.062.887 2.212.112.15 1.5 2.287 3.637 3.212.5.212.887.337 1.187.437.5.162.962.137 1.325.087.412-.062 1.287-.525 1.462-1.037.175-.512.175-.95.125-1.037-.05-.087-.187-.137-.337-.212z"/>
            </svg>
          </button>
          
          {/* Instagram */}
          <button onClick={() => partagerSurReseau('instagram')} className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
            </svg>
          </button>

          {/* Facebook */}
          <button onClick={() => partagerSurReseau('facebook')} className="w-12 h-12 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </button>

          {/* TikTok */}
          <button onClick={() => partagerSurReseau('tiktok')} className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.28 6.28 0 005.4 15.6a6.28 6.28 0 006.28 6.28 6.29 6.29 0 006.28-6.28V10.1a8.45 8.45 0 004.64 1.36V8.01a5.15 5.15 0 01-3.01-1.32z"/>
            </svg>
          </button>
        </div>

        {/* ACTIONS SECONDAIRES */}
        <div className="space-y-3">
          
          {/* Si le téléphone est compatible, afficher le gros bouton natif "Partager" */}
          {supportePartageNatif && (
            <button onClick={partageNatif} className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-lg active:scale-95">
              Partager via l&apos;appareil
            </button>
          )}

          <div className="flex gap-3">
            <button onClick={telechargerQR} className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 hover:border-black transition-all">
              Affiche QR
            </button>
            <button onClick={copierLien} className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 hover:border-black transition-all">
              Copier Lien
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}