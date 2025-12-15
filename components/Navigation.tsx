import React from 'react';
import { Home, MessageCircle, Mic2, Users, User } from 'lucide-react';

interface NavigationProps {
  currentView: string;
  setView: (view: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Aprender' },
    { id: 'tutor', icon: Mic2, label: 'Tutor IA' }, // Using Mic as generic Tutor/Speak icon
    { id: 'community', icon: Users, label: 'Social' },
    { id: 'profile', icon: User, label: 'Perfil' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 pb-6 flex justify-around items-center z-50">
      {navItems.map((item) => {
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center justify-center space-y-1 w-16 transition-colors duration-200 ${
              isActive ? 'text-blue-500' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <item.icon 
              size={24} 
              strokeWidth={isActive ? 2.5 : 2}
              className={isActive ? 'drop-shadow-sm' : ''}
            />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
