import React from 'react';
import { differenceInDays, parseISO } from 'date-fns';

interface TrialBannerProps {
  trialEndsAt: string;
  onUpgrade: () => void;
}

export const TrialBanner: React.FC<TrialBannerProps> = ({ trialEndsAt, onUpgrade }) => {
  const daysLeft = differenceInDays(parseISO(trialEndsAt), new Date());

  if (daysLeft < 0) return null; // Or show "Expired" state

  return (
    <div className="bg-orange-500 text-white text-sm font-semibold py-2 px-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
      <span>
        ⏳ Restam {daysLeft} dias do seu teste gratuito
      </span>
      <button 
        onClick={onUpgrade}
        className="bg-white text-orange-600 px-3 py-1 rounded-full text-xs uppercase font-bold hover:bg-orange-50 transition-colors"
      >
        Assinar PRO
      </button>
    </div>
  );
};
