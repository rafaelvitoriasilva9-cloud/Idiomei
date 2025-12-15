import React from 'react';
import { LANGUAGES } from '../constants';
import { ChevronRight } from 'lucide-react';

interface OnboardingViewProps {
  onSelectLanguage: (lang: string) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onSelectLanguage }) => {
  return (
    <div className="min-h-screen bg-blue-500 text-white flex flex-col p-6">
        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
            <h1 className="text-3xl font-black mb-2 leading-tight">Aprenda idiomas<br/>para a vida real</h1>
            <p className="text-blue-100 mb-8 font-medium">Escolha por onde começar:</p>

            <div className="space-y-3">
                <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
                    <div className="bg-slate-50 p-4 border-b border-slate-100">
                        <h2 className="text-slate-800 font-bold text-center">Qual idioma você gostaria de aprender?</h2>
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto">
                        {LANGUAGES.map((lang) => (
                            <button 
                                key={lang.id}
                                onClick={() => onSelectLanguage(lang.name)}
                                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition-colors group"
                            >
                                <div className="flex items-center gap-4">
                                    <span className="text-3xl shadow-sm rounded-full overflow-hidden">{lang.flag}</span>
                                    <span className="font-bold text-slate-700 text-lg group-hover:text-blue-500 transition-colors">{lang.name}</span>
                                </div>
                                <ChevronRight className="text-slate-300 group-hover:text-blue-500" />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
        <p className="text-center text-blue-200 text-sm mt-6 font-medium">IDIOMEI © 2024</p>
    </div>
  );
};
