
import React, { useState, useEffect } from 'react';
import { X, Volume2, Play, ArrowRight, Check, RotateCcw, Loader2, Sparkles, SkipForward } from 'lucide-react';
import { generateDailyLesson } from '../services/geminiService';
import { speak } from '../services/audio';
import { LessonData } from '../types';

interface LessonViewProps {
  language: string;
  moduleTopic: string;
  moduleLevel: string;
  lessonNum: number; // Número da lição na jornada (1 a 5)
  onExit: () => void;
  onComplete: () => void;
}

export const LessonView: React.FC<LessonViewProps> = ({ language, moduleTopic, moduleLevel, lessonNum, onExit, onComplete }) => {
  const [loading, setLoading] = useState(true);
  const [lessonData, setLessonData] = useState<LessonData | null>(null);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  
  // Step 0 State (Translate)
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  
  const progress = ((step + 1) / 3) * 100;
  // Storage key única para cache temporário
  const storageKey = `idiomei_lesson_${language}_${moduleTopic}_${lessonNum}`;

  useEffect(() => {
      const loadLesson = async () => {
          setLoading(true);

          const savedState = localStorage.getItem(storageKey);
          if (savedState) {
              try {
                  const parsed = JSON.parse(savedState);
                  if (parsed.lessonData) {
                      setLessonData(parsed.lessonData);
                      setLoading(false);
                      return;
                  }
              } catch (e) { localStorage.removeItem(storageKey); }
          }

          // Gera lição específica para este número
          const data = await generateDailyLesson(language, moduleLevel, moduleTopic, lessonNum);
          if (data) {
              setLessonData(data);
          } else {
              // Fallback básico
              setLessonData({
                  type: 'translate',
                  step0: { 
                      type: 'translate',
                      instruction: 'Traduza esta frase',
                      targetSentence: "Hello Friend", 
                      translation: "Olá Amigo", 
                      availableWords: ["Olá", "Amigo", "Tchau", "Hoje"] 
                  },
                  step1: { 
                      targetSentence: "Nice to meet you", 
                      avatarSeed: "Felix" 
                  }
              });
          }
          setLoading(false);
      };
      loadLesson();
  }, [language, moduleTopic, moduleLevel, lessonNum]);

  // Reset states on step change
  useEffect(() => {
    setResult('idle');
    setFeedbackMsg('');
    setSelectedWords([]);
    
    // Auto-play audio instruction if Listen type
    if (lessonData && step === 0 && lessonData.step0.type === 'listen') {
        setTimeout(() => speak(lessonData.step0.targetSentence, language), 800);
    }
  }, [step, lessonData]);

  // -- HANDLERS --

  const handleWordSelect = (word: string) => {
    if (result !== 'idle') return;
    if (selectedWords.includes(word)) {
        setSelectedWords(selectedWords.filter(w => w !== word));
    } else {
        setSelectedWords([...selectedWords, word]);
    }
  };

  const handleVerifyStep0 = () => {
      if (!lessonData) return;
      const currentStep = lessonData.step0;

      if (currentStep.type === 'translate') {
          const userSentence = selectedWords.join(' ').toLowerCase().replace(/[.,!?]/g, '');
          const target = currentStep.translation.toLowerCase().replace(/[.,!?]/g, '');
          const isCorrect = userSentence === target || (selectedWords.length >= target.split(' ').length && target.split(' ').every(w => userSentence.includes(w)));
          
          if (isCorrect) {
              setResult('success');
              speak(currentStep.targetSentence, language);
          } else {
              setResult('error');
              setFeedbackMsg('Ordem incorreta. Tente novamente.');
              setTimeout(() => { setResult('idle'); setFeedbackMsg(''); }, 2000);
          }
      } else if (currentStep.type === 'listen') {
          // Para exercícios do tipo "listen", apenas damos play e marcamos como sucesso ao clicar em confirmar
          // (Poderia ser um exercício de ditado, mas para simplificar vamos manter como compreensão auditiva)
          speak(currentStep.targetSentence, language);
          setResult('success');
      }
  };

  const handlePlayAudio = (text: string) => {
      speak(text, language);
  };

  // Substitui a lógica de microfone por apenas ouvir
  const handleListenCheck = () => {
      if (!lessonData) return;
      speak(lessonData.step1.targetSentence, language);
      setResult('success');
      setFeedbackMsg('Ótimo! Continue praticando.');
  };

  const handleNext = () => {
      if (step < 2) {
          setStep(step + 1);
      } else {
          localStorage.removeItem(storageKey);
          onComplete();
      }
  }

  // --- RENDER ---

  if (loading) {
      return (
          <div className="fixed inset-0 bg-slate-50 z-[60] flex flex-col items-center justify-center animate-in fade-in">
              <Sparkles size={48} className="text-blue-500 animate-spin-slow mb-4" />
              <h2 className="text-xl font-bold text-slate-700">Preparando sua Jornada...</h2>
              <p className="text-slate-400 text-sm mt-2">{moduleTopic}</p>
          </div>
      );
  }

  if (!lessonData) return null;

  return (
    <div className="fixed inset-0 bg-white z-[60] flex flex-col">
      {/* Header */}
      <div className="px-4 py-6 flex items-center gap-4">
        <button onClick={onExit} className="text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>
        <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto w-full">
        
        {/* STEP 0: VARIED EXERCISE */}
        {step === 0 && (
            <div className="w-full flex flex-col items-center animate-in slide-in-from-right">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">
                    {lessonData.step0.instruction || "Traduza esta frase"}
                </h2>

                {/* Translate UI */}
                {(lessonData.step0.type === 'translate' || lessonData.step0.type === 'speak') && (
                    <>
                        <div className="flex items-center gap-3 mb-8 mt-4 w-full justify-center">
                            <button onClick={() => handlePlayAudio(lessonData.step0.targetSentence)} className="bg-blue-500 p-3 rounded-2xl text-white shadow-md active:translate-y-1">
                                <Volume2 size={24} />
                            </button>
                            <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 text-lg font-bold text-slate-700 relative shadow-sm">
                                {lessonData.step0.targetSentence}
                            </div>
                        </div>

                        {/* Selected Words Area */}
                        <div className="w-full min-h-[60px] border-b-2 border-slate-100 mb-8 flex flex-wrap gap-2 justify-center items-center py-2">
                            {selectedWords.map((word, idx) => (
                                <button key={`sel-${idx}`} onClick={() => handleWordSelect(word)} className="bg-white border-2 border-slate-200 border-b-4 rounded-xl px-4 py-2 font-bold text-slate-700 text-sm animate-zoom-in">
                                    {word}
                                </button>
                            ))}
                        </div>

                        {/* Word Bank */}
                        <div className="flex flex-wrap gap-2 justify-center w-full">
                            {lessonData.step0.availableWords?.map((word, idx) => {
                                const isUsed = selectedWords.includes(word);
                                return (
                                    <button key={`${word}-${idx}`} onClick={() => handleWordSelect(word)} disabled={isUsed}
                                        className={`border-2 border-b-4 rounded-xl px-4 py-3 font-bold text-slate-700 transition-all ${isUsed ? 'bg-slate-100 text-transparent border-transparent scale-90' : 'bg-white border-slate-200 active:border-b-2 active:translate-y-1'}`}>
                                        {word}
                                    </button>
                                );
                            })}
                        </div>
                    </>
                )}

                {/* Listen UI (Simplified for Step 0) */}
                {lessonData.step0.type === 'listen' && (
                     <>
                        <div className="bg-blue-50 p-6 rounded-3xl mb-8 mt-4 w-full">
                            <p className="text-xl font-bold text-blue-900">Ouça e aprenda</p>
                        </div>
                        <button onClick={() => handlePlayAudio(lessonData.step0.targetSentence)} className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center shadow-xl active:scale-95 transition-transform mb-6">
                            <Volume2 size={40} className="text-white" />
                        </button>
                        <div className="bg-white border-2 border-slate-100 p-4 rounded-xl text-slate-500 text-sm">
                            "{lessonData.step0.targetSentence}"
                        </div>
                    </>
                )}
            </div>
        )}

        {/* STEP 1: LISTENING CHALLENGE (Formerly Speaking) */}
        {step === 1 && (
            <div className="w-full flex flex-col items-center animate-in slide-in-from-right">
                 <h2 className="text-2xl font-bold text-slate-800 mb-8">Ouça com atenção:</h2>
                 
                 <div className="mb-8 cursor-pointer" onClick={() => handleListenCheck()}>
                     <div className="flex flex-col items-center justify-center gap-4 mb-4">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${lessonData.step1.avatarSeed}`} className="w-24 h-24 rounded-full border-4 border-slate-100" />
                        
                        <div className="bg-white border-2 border-slate-200 p-6 rounded-2xl text-xl font-bold text-slate-700 shadow-sm text-center">
                            {result === 'success' ? lessonData.step1.targetSentence : "..."}
                        </div>
                     </div>
                 </div>

                 <button 
                    onClick={handleListenCheck}
                    className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-xl ${
                        result === 'success' ? 'bg-green-500' : 'bg-blue-500 active:scale-95'
                    }`}
                 >
                     <Volume2 size={40} className="text-white" />
                 </button>
                 
                 <p className="mt-6 font-bold text-sm text-slate-400">
                     {feedbackMsg || "Toque para ouvir a frase"}
                 </p>
            </div>
        )}
        
        {/* STEP 2: COMPLETION */}
        {step === 2 && (
             <div className="flex flex-col items-center animate-in zoom-in">
                 <div className="w-full h-48 bg-yellow-400 rounded-2xl mb-6 flex items-center justify-center shadow-lg relative overflow-hidden">
                    <Sparkles className="absolute text-yellow-200 w-full h-full opacity-50 animate-pulse" />
                    <Check size={80} className="text-yellow-800 relative z-10" />
                 </div>
                 <h2 className="text-3xl font-black text-slate-800 mb-2">Lição Concluída!</h2>
                 <p className="text-slate-500 font-bold mb-8">Você está mais perto da fluência.</p>
                 <div className="flex gap-4 w-full">
                     <div className="flex-1 bg-blue-500 rounded-2xl p-4 text-white shadow-md">
                         <p className="font-bold text-xs uppercase opacity-80">XP Ganho</p>
                         <p className="font-black text-3xl">+20</p>
                     </div>
                     <div className="flex-1 bg-green-500 rounded-2xl p-4 text-white shadow-md">
                         <p className="font-bold text-xs uppercase opacity-80">Progresso</p>
                         <p className="font-black text-3xl">20%</p>
                     </div>
                 </div>
             </div>
        )}
      </div>

      {/* Footer */}
      <div className={`p-4 border-t transition-colors duration-300 ${result === 'success' ? 'bg-green-100 border-green-200' : (result === 'error' ? 'bg-red-100 border-red-200' : 'bg-white border-slate-200')}`}>
        <div className="flex justify-between items-center max-w-md mx-auto">
            <div className="flex-1">
                {result === 'success' && <span className="text-green-700 font-bold flex items-center gap-2"><Check size={20}/> Correto!</span>}
                {result === 'error' && <span className="text-red-600 font-bold flex items-center gap-2"><X size={20}/> Tente novamente</span>}
            </div>

            {step === 0 && (
                lessonData.step0.type === 'translate' ? (
                    result === 'success' ? 
                    <button onClick={handleNext} className="bg-green-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_4px_0_#15803d]">CONTINUAR</button> :
                    <button onClick={handleVerifyStep0} disabled={selectedWords.length === 0} className={`font-bold py-3 px-8 rounded-xl uppercase ${selectedWords.length > 0 ? 'bg-green-500 text-white shadow-[0_4px_0_#15803d]' : 'bg-slate-200 text-slate-400'}`}>VERIFICAR</button>
                ) : (
                    <button onClick={() => { handleVerifyStep0(); setTimeout(handleNext, 1000); }} className="bg-green-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_4px_0_#15803d]">CONTINUAR</button>
                )
            )}

            {step === 1 && (
                result === 'success' ? 
                <button onClick={handleNext} className="bg-green-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_4px_0_#15803d]">CONTINUAR</button> :
                <button className="bg-slate-200 text-slate-400 font-bold py-3 px-8 rounded-xl uppercase cursor-not-allowed">CONTINUAR</button>
            )}

            {step === 2 && (
                <button onClick={handleNext} className="w-full bg-green-500 text-white font-bold py-3 px-8 rounded-xl shadow-[0_4px_0_#15803d]">FINALIZAR</button>
            )}
        </div>
      </div>
    </div>
  );
};
