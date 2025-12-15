import React, { useEffect } from 'react';
import { CheckCircle, Crown, PartyPopper, ArrowRight } from 'lucide-react';

interface PaymentSuccessViewProps {
  planId: string;
  onContinue: () => void;
}

export const PaymentSuccessView: React.FC<PaymentSuccessViewProps> = ({ planId, onContinue }) => {
  
  const getPlanDetails = () => {
    switch(planId) {
      case 'pro_plus':
        return {
          title: "Plano PRO PLUS Ativado!",
          subtitle: "Você garantiu 1 ano de aprendizado ilimitado.",
          color: "bg-yellow-400 text-yellow-900",
          icon: <Crown size={64} className="text-yellow-600 mb-4" />,
          features: ["Acesso total liberado", "Badge VIP adicionada", "Tutor IA Ilimitado"]
        };
      case 'pro':
        return {
          title: "Assinatura PRO Confirmada!",
          subtitle: "Seu mês de imersão total começa agora.",
          color: "bg-blue-500 text-white",
          icon: <CheckCircle size={64} className="text-blue-200 mb-4" />,
          features: ["Sem anúncios", "Aulas Offline", "Tutor IA Ilimitado"]
        };
      case 'free':
        return {
          title: "Bem-vindo ao IDIOMEI!",
          subtitle: "Seu período de teste gratuito de 3 dias começou.",
          color: "bg-green-500 text-white",
          icon: <PartyPopper size={64} className="text-green-200 mb-4" />,
          features: ["Acesso a todos os idiomas", "Avaliação de pronúncia", "Comunidade básica"]
        };
      default: // Fallback for 'welcome' action or undefined plans
        return {
          title: "Bem-vindo ao IDIOMEI!",
          subtitle: "Seu período de teste gratuito começou.",
          color: "bg-green-500 text-white",
          icon: <PartyPopper size={64} className="text-green-200 mb-4" />,
          features: ["Acesso básico", "Avaliação de pronúncia", "Comunidade"]
        };
    }
  };

  const details = getPlanDetails();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300">
        <div className={`${details.color} p-8 text-center flex flex-col items-center justify-center`}>
            {details.icon}
            <h1 className="text-2xl font-black mb-2">{details.title}</h1>
            <p className="opacity-90 font-medium">{details.subtitle}</p>
        </div>
        
        <div className="p-8">
            <h3 className="text-slate-500 font-bold uppercase text-xs tracking-wider mb-4">O que está liberado:</h3>
            <ul className="space-y-4 mb-8">
                {details.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-slate-700 font-bold">
                        <div className="bg-green-100 p-1 rounded-full">
                            <CheckCircle size={16} className="text-green-600" />
                        </div>
                        {feature}
                    </li>
                ))}
            </ul>

            <button 
                onClick={onContinue}
                className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
            >
                Começar a Estudar <ArrowRight size={20} />
            </button>
        </div>
      </div>
    </div>
  );
};