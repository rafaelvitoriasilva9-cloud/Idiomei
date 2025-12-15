
import React, { useState } from 'react';
import { Check, Lock, Star, Zap, ChevronDown, Globe, Award, MapPin, Play } from 'lucide-react';
import { User, UserLevel } from '../types';
import { LANGUAGES } from '../constants';
import { CertificateView } from './CertificateView';

interface HomeViewProps {
  user: User;
  onStartLesson: (topic: string, level: string, journeyId: number, lessonNum: number) => void;
  onLanguageChange: (lang: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ user, onStartLesson, onLanguageChange }) => {
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  // Find current language data
  const currentLangObj = LANGUAGES.find(l => l.name === user.currentLanguage) || LANGUAGES[0];

  // Definição dos Módulos (Temas Gerais)
  const modules = [
    { id: 1, title: 'Fundamentos', theme: 'Introdução & Cumprimentos', color: 'bg-green-500' },
    { id: 2, title: 'Explorador', theme: 'Comida & Restaurante', color: 'bg-blue-500' },
    { id: 3, title: 'Viajante', theme: 'Viagem & Direções', color: 'bg-indigo-500' },
    { id: 4, title: 'Social', theme: 'Família & Amigos', color: 'bg-purple-500' },
    { id: 5, title: 'Profissional', theme: 'Trabalho & Carreira', color: 'bg-orange-500' },
    { id: 6, title: 'Mestre', theme: 'Cultura & Debates', color: 'bg-red-500' },
  ];

  // Encontra o módulo atual do usuário para exibir
  // Se user.currentModule > modules.length, mostra o último (ou lógica de infinito)
  const activeModule = modules.find(m => m.id === user.currentModule) || modules[modules.length - 1];
  
  // LÓGICA DE JORNADAS (REQUEST DO USUÁRIO)
  // Módulo 1 = 7 jornadas
  // Módulo 2 = 9 jornadas
  // Módulo 3 = 11 jornadas
  // Fórmula: 7 + (ModuleIndex * 2)
  const totalJourneys = 7 + ((activeModule.id - 1) * 2);

  // Array de jornadas gerado dinamicamente para renderizar o mapa
  const journeys = Array.from({ length: totalJourneys }, (_, i) => {
      const journeyNum = i + 1;
      return {
          id: journeyNum,
          // Tópico varia levemente baseado no index para dar sabor, mas mantém tema do módulo
          topic: `${activeModule.theme} - Parte ${journeyNum}`,
          totalLessons: 5 // Cada jornada tem 5 lições (variadas)
      };
  });

  return (
    <div className="pb-24 min-h-screen bg-slate-50 relative" onClick={() => isLangMenuOpen && setIsLangMenuOpen(false)}>
      
      {showCertificate && (
          <CertificateView user={user} onClose={() => setShowCertificate(false)} />
      )}

      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm px-4 py-3 transition-all">
          <div className="flex justify-between items-center max-w-lg mx-auto">
            {/* Language Selector */}
            <div className="relative">
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsLangMenuOpen(!isLangMenuOpen);
                    }}
                    className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 p-1.5 pr-3 rounded-xl transition-colors border border-slate-200"
                >
                    <span className="text-2xl shadow-sm rounded-md overflow-hidden">{currentLangObj.flag}</span>
                    <div className="flex flex-col items-start">
                        <span className="text-[10px] text-slate-500 font-extrabold uppercase leading-none tracking-wide">Curso</span>
                        <div className="flex items-center gap-1">
                            <span className="text-sm font-black text-slate-800 leading-none">{currentLangObj.name}</span>
                            <ChevronDown size={14} className="text-slate-400" />
                        </div>
                    </div>
                </button>
                {/* Dropdown omitted for brevity, same as before */}
                {isLangMenuOpen && (
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                        {LANGUAGES.map(lang => (
                             <button
                                key={lang.id}
                                onClick={() => onLanguageChange(lang.name)}
                                className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 text-left border-b border-slate-50"
                            >
                                <span className="text-2xl">{lang.flag}</span>
                                <span className="font-bold text-slate-700">{lang.name}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex items-center space-x-2">
                <div className="flex items-center text-orange-500 font-bold bg-white border border-slate-100 px-2 py-1.5 rounded-xl shadow-sm">
                    <Zap className="fill-orange-500 mr-1" size={18} />
                    <span className="text-sm">{user.streak}</span>
                </div>
                <div className="flex items-center text-blue-500 font-bold bg-white border border-slate-100 px-2 py-1.5 rounded-xl shadow-sm">
                    <Star className="fill-blue-500 mr-1" size={18} />
                    <span className="text-sm">{user.gems}</span>
                </div>
            </div>
        </div>
      </div>

      <div className="px-4 pt-6">
        
        {/* Module Header Banner */}
        <div className={`mb-8 ${activeModule.color} p-6 rounded-3xl shadow-lg text-white relative overflow-hidden`}>
            <div className="relative z-10">
                <p className="text-xs font-black uppercase tracking-widest opacity-80 mb-1">Módulo {activeModule.id}</p>
                <h1 className="text-3xl font-black mb-1">{activeModule.title}</h1>
                <p className="font-medium opacity-90">{activeModule.theme}</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-20 transform rotate-12">
                <MapPin size={120} fill="white" />
            </div>
        </div>

        {/* The Journey Map */}
        <div className="flex flex-col items-center space-y-4 relative z-0 pb-10">
            {/* SVG Path Line - Sinuoso */}
            <svg className="absolute top-0 left-0 w-full h-full -z-10 pointer-events-none" style={{ minHeight: '100%' }}>
                <path 
                    d={`M 50% 0 ${journeys.map((_, i) => {
                        const y = i * 110 + 60;
                        const x = i % 2 === 0 ? '50%' : (i % 4 === 1 ? '70%' : '30%'); // Ziguezague simples
                        return `L ${x} ${y}`;
                    }).join(' ')}`}
                    fill="none" 
                    stroke="#e2e8f0" 
                    strokeWidth="8" 
                    strokeLinecap="round"
                    strokeDasharray="12 12"
                />
            </svg>

            {journeys.map((journey, index) => {
                // Lógica de Status da Jornada
                const isCompleted = user.currentJourney > journey.id;
                const isCurrent = user.currentJourney === journey.id;
                const isLocked = user.currentJourney < journey.id;

                // Cálculo de progresso dentro da jornada atual (0 a 5 lições)
                const currentLessonNum = isCurrent ? user.completedLessonsInJourney : (isCompleted ? 5 : 0);
                const progressPercent = (currentLessonNum / 5) * 100;

                // Estilos do Botão
                let buttonClass = "w-20 h-20 rounded-full flex items-center justify-center border-b-8 transition-all relative ";
                if (isCompleted) buttonClass += "bg-yellow-400 border-yellow-600 text-yellow-900";
                else if (isCurrent) buttonClass += "bg-blue-500 border-blue-700 text-white shadow-xl scale-110 z-10 cursor-pointer active:translate-y-2 active:border-b-0";
                else buttonClass += "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed";

                // Posição Ziguezague
                const offset = index % 2 === 0 ? 'translate-x-0' : (index % 4 === 1 ? 'translate-x-12' : '-translate-x-12');

                return (
                    <div key={journey.id} className={`flex flex-col items-center ${offset} relative group h-24 justify-center`}>
                        
                        {isCurrent && (
                            <div className="absolute -top-12 animate-bounce z-20 pointer-events-none whitespace-nowrap">
                                <div className="bg-white text-blue-600 px-3 py-1.5 rounded-xl font-bold text-xs shadow-md border border-blue-100 uppercase tracking-wide">
                                    Começar
                                </div>
                                <div className="w-3 h-3 bg-white transform rotate-45 mx-auto -mt-1.5 border-b border-r border-blue-100"></div>
                            </div>
                        )}

                        <div className="relative">
                            {/* Circular Progress for Current Journey */}
                            {isCurrent && (
                                <svg className="absolute -top-2 -left-2 w-24 h-24 transform -rotate-90 pointer-events-none">
                                    <circle cx="48" cy="48" r="46" stroke="#e2e8f0" strokeWidth="6" fill="none" />
                                    <circle 
                                        cx="48" cy="48" r="46" 
                                        stroke="#3b82f6" strokeWidth="6" fill="none" 
                                        strokeDasharray="289"
                                        strokeDashoffset={289 - (289 * progressPercent / 100)}
                                        strokeLinecap="round"
                                        className="transition-all duration-1000 ease-out"
                                    />
                                </svg>
                            )}

                            <button 
                                onClick={!isLocked ? () => onStartLesson(journey.topic, 'Intermediário', journey.id, user.completedLessonsInJourney + 1) : undefined}
                                disabled={isLocked}
                                className={buttonClass}
                            >
                                {isCompleted ? <Check size={32} strokeWidth={4} /> : (isLocked ? <Lock size={24} /> : <Play size={32} fill="white" />)}
                                
                                {/* Inner Shine */}
                                <div className="absolute top-2 left-2 w-6 h-6 bg-white opacity-20 rounded-full blur-[2px]"></div>
                            </button>
                        </div>

                        {/* Label */}
                        <div className="absolute -bottom-6 whitespace-nowrap bg-white/60 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-slate-500">
                           Jornada {journey.id}
                        </div>
                    </div>
                );
            })}

            {/* Baú de Recompensa Final */}
            <div className="mt-8 flex flex-col items-center opacity-50 grayscale">
                <div className="w-24 h-20 bg-yellow-500 rounded-xl border-b-8 border-yellow-700 flex items-center justify-center">
                    <Lock size={32} className="text-yellow-900" />
                </div>
                <p className="text-xs font-bold text-slate-400 mt-2 uppercase">Certificado Módulo {activeModule.id}</p>
            </div>

        </div>
      </div>
    </div>
  );
};
