"use client";

import { useLangue } from '@/app/contexte/LangueContext';

export default function SelecteurLangue() {
  const { langue, changerLangue } = useLangue();

  return (
    <div className="flex bg-gray-100 p-1 rounded-full w-fit border border-gray-200 shadow-inner">
      <button
        onClick={() => changerLangue('fr')}
        className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full transition-all ${
          langue === 'fr' ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'
        }`}
      >
        FR
      </button>
      <button
        onClick={() => changerLangue('en')}
        className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full transition-all ${
          langue === 'en' ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'
        }`}
      >
        EN
      </button>
    </div>
  );
}