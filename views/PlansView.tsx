
import React from 'react';
import { Check, Crown, Zap, Lock, Clock } from 'lucide-react';
import { CAKTO_PLANS } from '../constants';

interface PlansViewProps {
    isLocked?: boolean;
}

export const PlansView: React.FC<PlansViewProps> = ({ isLocked = false }) => {
  return (
    <div className={`pb-24 pt-4 px-4 min-h-screen ${isLocked ? 'bg-slate-900' : 'bg-slate-50'}`}>
        
        {isLocked && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-0 pointer-events-none"></div>
        )}

        <div className="relative z-10">
            <div className="text-center mb-8 mt-4">
                {isLocked ? (
                    <div className="animate-in slide-in-from-top duration-500">
                        <div className="mx-auto bg-red-500 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-xl shadow-red-500/30">
                            <Lock size={32} className="text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-white mb-2">Seu teste acabou!</h1>
                        <p className="text-slate-300 max-w-xs mx-auto">
                            O período de 72 horas expirou. Para continuar aprendendo e não perder seu streak, escolha um plano abaixo.
                        </p>
                    </div>
                ) : (
                    <>
                        <h1 className="text-3xl font-black text-slate-800 mb-2">Seja PRO</h1>
                        <p className="text-slate-500">Desbloqueie todo o seu potencial instantaneamente.</p>
                    </>
                )}
            </div>

            <div className="space-y-6">
                {/* PRO Plan */}
                <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-blue-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">POPULAR</div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                            <Zap size={24} fill="currentColor" />
                        </div>
                        <div>
                            <h3 className="font-bold text-xl text-slate-900">Plano PRO</h3>
                            <p className="text-slate-500 font-medium">{CAKTO_PLANS[1].price}</p>
                        </div>
                    </div>
                    <ul className="space-y-3 mb-6">
                        {CAKTO_PLANS[1].features.map((feat, i) => (
                            <li key={i} className="flex items-center gap-2 text-slate-600 text-sm">
                                <Check size={16} className="text-green-500" /> {feat}
                            </li>
                        ))}
                    </ul>
                    <a href={CAKTO_PLANS[1].checkoutUrl} className="block w-full text-center bg-blue-500 text-white font-bold py-3 rounded-xl shadow-blue-200 shadow-lg hover:bg-blue-600 transition-all">
                        Assinar Mensal
                    </a>
                    <p className="text-center text-[10px] text-slate-400 mt-2">Liberação automática imediata após pagamento.</p>
                </div>

                {/* PRO PLUS Plan */}
                <div className="bg-gradient-to-br from-indigo-900 to-purple-800 rounded-3xl p-6 shadow-xl text-white relative border-4 border-yellow-400/30">
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-yellow-900 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider shadow-sm">
                        Melhor Valor
                    </div>
                    <div className="flex items-center gap-3 mb-4 mt-2">
                        <div className="p-3 bg-white/20 rounded-full text-yellow-400">
                            <Crown size={24} fill="currentColor" />
                        </div>
                        <div>
                            <h3 className="font-bold text-xl">PRO PLUS</h3>
                            <p className="text-indigo-200 font-medium">{CAKTO_PLANS[2].price}</p>
                        </div>
                    </div>
                    <ul className="space-y-3 mb-6">
                        {CAKTO_PLANS[2].features.map((feat, i) => (
                            <li key={i} className="flex items-center gap-2 text-indigo-100 text-sm">
                                <Check size={16} className="text-yellow-400" /> {feat}
                            </li>
                        ))}
                    </ul>
                    <a href={CAKTO_PLANS[2].checkoutUrl} className="block w-full text-center bg-yellow-400 text-yellow-900 font-black py-3 rounded-xl shadow-lg hover:bg-yellow-300 transition-all">
                        Assinar Anual (Economize 45%)
                    </a>
                    <p className="text-center text-[10px] text-indigo-200/60 mt-2">Liberação automática imediata após pagamento.</p>
                </div>
            </div>
            
            <p className={`text-center text-xs mt-8 ${isLocked ? 'text-slate-500' : 'text-slate-400'}`}>
                Cobrança processada seguramente via Cakto. <br/>
                Sua conta será atualizada automaticamente neste mesmo app.
            </p>
        </div>
    </div>
  );
};
