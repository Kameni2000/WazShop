import Link from 'next/link';
import ThemeToggle from '@/composants/ThemeToggle';

export default function Accueil() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-sans selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
      
      {/* Navigation ultra-minimaliste */}
      <nav className="flex justify-between items-center p-6 max-w-5xl mx-auto">
        <div className="text-2xl font-black tracking-tighter">WazShop.</div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link 
            href="/tableau-de-bord" 
            className="text-sm font-bold border border-gray-200 dark:border-gray-700 px-5 py-2.5 rounded-full hover:border-black dark:hover:border-white transition-colors"
          >
            Mon espace
          </Link>
        </div>
      </nav>

      {/* Section Héro (Le message principal) */}
      <main className="max-w-5xl mx-auto px-6 pt-20 pb-32 text-center">
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-tight">
          Vendez sur WhatsApp, <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-900 dark:from-white to-gray-400 dark:to-gray-600">
            sans la complexité.
          </span>
        </h1>
        
        <p className="text-xl text-gray-500 dark:text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          La plateforme ultra-simple pour créer votre vitrine, ajouter vos articles et recevoir vos commandes directement sur votre téléphone.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link 
            href="/tableau-de-bord" 
            className="bg-black dark:bg-white text-white dark:text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-transform hover:scale-105 shadow-lg"
          >
            Créer ma boutique gratuite
          </Link>
          <Link 
            href="/julie" 
            className="text-gray-600 dark:text-gray-400 font-semibold px-8 py-4 hover:text-black dark:hover:text-white transition-colors"
          >
            Voir un exemple ↗
          </Link>
        </div>

        {/* Section des arguments (Pourquoi choisir WazShop) */}
        <div className="grid md:grid-cols-3 gap-12 mt-32 text-left">
          
          <div className="group">
            <div className="bg-gray-50 dark:bg-gray-800 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:bg-black dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-black transition-colors duration-300">
              ⚡️
            </div>
            <h3 className="text-xl font-bold mb-3">Ultra rapide</h3>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
              Aucune configuration technique. Ajoutez un article, fixez un prix, et votre vitrine est en ligne instantanément.
            </p>
          </div>

          <div className="group">
            <div className="bg-gray-50 dark:bg-gray-800 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:bg-black dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-black transition-colors duration-300">
              📱
            </div>
            <h3 className="text-xl font-bold mb-3">Pensé pour le mobile</h3>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
              Une interface fluide et légère, parfaitement adaptée à l&apos;utilisation sur téléphone pour vous et vos clients.
            </p>
          </div>

          <div className="group">
            <div className="bg-gray-50 dark:bg-gray-800 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-2xl group-hover:bg-black dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-black transition-colors duration-300">
              💬
            </div>
            <h3 className="text-xl font-bold mb-3">Lien direct WhatsApp</h3>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
              Vos clients cliquent sur commander et vous recevez un message clair et détaillé directement dans vos discussions.
            </p>
          </div>

        </div>
      </main>

    </div>
  );
}