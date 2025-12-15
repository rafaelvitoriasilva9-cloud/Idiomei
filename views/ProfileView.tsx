
import React, { useState, useRef } from 'react';
import { Settings, LogOut, CreditCard, Edit3, Crown, Zap, Star, Trophy, ChevronRight, X, Save, Camera, Upload, Bell } from 'lucide-react';
import { User, PlanType } from '../types';
import { signOut } from '../services/auth';
import { sendDailyReminder } from '../services/notification';

interface ProfileViewProps {
  user: User;
  onNavigateToPlans: () => void;
  onUpdateProfile: (name: string, avatarUrl: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onNavigateToPlans, onUpdateProfile }) => {
  // Estados para modais
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  
  // Estados de edição
  const [editName, setEditName] = useState(user.name);
  const [previewAvatar, setPreviewAvatar] = useState(user.avatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSignOut = async () => {
    // Apenas chamamos o signOut. O App.tsx escuta a mudança de estado e renderiza o LoginView.
    // Não usar window.location.reload() para evitar tela branca.
    await signOut();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setPreviewAvatar(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const saveProfile = () => {
      onUpdateProfile(editName, previewAvatar);
      setShowEditModal(false);
  };

  const handleEnableNotifications = async () => {
      // Trigger a test notification to ask for permission and show the logic
      await sendDailyReminder(user);
      alert("Lembretes ativados! Enviaremos uma notificação de teste.");
  };

  const isPro = user.isPro;

  return (
    <div className="pb-24 pt-4 px-4 min-h-screen bg-slate-50 relative">
      
      {/* --- EDIT PROFILE MODAL --- */}
      {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-black text-slate-800">Editar Perfil</h3>
                      <button onClick={() => setShowEditModal(false)} className="bg-slate-100 p-2 rounded-full hover:bg-slate-200">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>
                  
                  <div className="flex flex-col items-center mb-6">
                      <div className="relative mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <img 
                            src={previewAvatar} 
                            alt="Avatar Preview" 
                            className="w-24 h-24 rounded-full border-4 border-blue-100 bg-slate-50 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="text-white" size={24} />
                        </div>
                        <button 
                            className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full text-white border-2 border-white hover:bg-blue-600 transition-transform"
                        >
                            <Upload size={14} />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                      </div>
                      <p className="text-xs text-slate-400">Toque para escolher uma foto da galeria</p>
                  </div>

                  <div className="space-y-4">
                      <div>
                          <label className="text-xs font-bold text-slate-500 uppercase ml-2">Seu Nome</label>
                          <input 
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                      </div>
                      <button 
                        onClick={saveProfile}
                        className="w-full bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 flex items-center justify-center gap-2 hover:bg-blue-600 active:scale-95 transition-all"
                      >
                          <Save size={18} /> Salvar Alterações
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* --- SUBSCRIPTION MODAL --- */}
      {showSubscriptionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl">
                  <div className={`p-6 ${isPro ? 'bg-blue-600' : 'bg-slate-800'} text-white text-center`}>
                      {isPro ? <Crown size={48} className="mx-auto mb-2 text-yellow-400" /> : <Settings size={48} className="mx-auto mb-2 text-slate-400" />}
                      <h3 className="text-xl font-black">{isPro ? 'Assinatura PRO' : 'Plano Gratuito'}</h3>
                      <p className="text-sm opacity-80">{isPro ? 'Ativa e renovando' : 'Você está no período de testes'}</p>
                  </div>
                  <div className="p-6">
                      <div className="space-y-4 mb-6">
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                              <span className="text-slate-500 font-bold text-sm">Status</span>
                              <span className={`font-bold text-sm ${isPro ? 'text-green-500' : 'text-orange-500'}`}>
                                  {isPro ? 'Ativo' : 'Trial (Expira em breve)'}
                              </span>
                          </div>
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                              <span className="text-slate-500 font-bold text-sm">Expira em</span>
                              <span className="font-bold text-slate-800 text-sm">
                                  {new Date(user.trialEndsAt).toLocaleDateString()}
                              </span>
                          </div>
                      </div>
                      <button onClick={() => setShowSubscriptionModal(false)} className="w-full bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200">
                          Fechar
                      </button>
                  </div>
              </div>
          </div>
      )}


      {/* Header & Settings */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Perfil</h1>
        <button className="text-slate-400 hover:text-blue-500 transition-colors">
          <Settings size={24} />
        </button>
      </div>

      {/* User Info Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col items-center mb-6 relative overflow-hidden">
        {isPro && (
             <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
                 <Crown size={12} fill="currentColor" /> PRO
             </div>
        )}
        
        <div className="relative mb-4">
            <img 
                src={user.avatarUrl} 
                alt={user.name} 
                className={`w-24 h-24 rounded-full object-cover border-4 ${isPro ? 'border-yellow-400' : 'border-slate-100'}`} 
            />
            <button 
                onClick={() => {
                    setEditName(user.name);
                    setPreviewAvatar(user.avatarUrl);
                    setShowEditModal(true);
                }}
                className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full border-2 border-white hover:bg-blue-600 transition-colors"
            >
                <Edit3 size={14} />
            </button>
        </div>
        
        <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
        <p className="text-slate-500 text-sm mb-2">{user.email}</p>
        <div className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase tracking-wide">
            {user.level}
        </div>
      </div>

      {/* Gamification Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-xl">
                  <Zap size={24} className="text-orange-500 fill-orange-500" />
              </div>
              <div>
                  <p className="text-xl font-black text-slate-800">{user.streak}</p>
                  <p className="text-xs text-slate-400 font-bold uppercase">Dias seguidos</p>
              </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-xl">
                  <Star size={24} className="text-blue-500 fill-blue-500" />
              </div>
              <div>
                  <p className="text-xl font-black text-slate-800">{user.gems}</p>
                  <p className="text-xs text-slate-400 font-bold uppercase">Gemas</p>
              </div>
          </div>
          
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3 col-span-2">
              <div className="bg-yellow-100 p-2 rounded-xl">
                  <Trophy size={24} className="text-yellow-600 fill-yellow-600" />
              </div>
              <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-sm font-bold text-slate-800">Liga Safira</p>
                    <p className="text-xs text-slate-400 font-bold">#4 Lugar</p>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 w-3/4 rounded-full"></div>
                  </div>
              </div>
          </div>
      </div>

      {/* Subscription Banner */}
      {!isPro ? (
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-5 text-white shadow-lg mb-8 relative overflow-hidden">
              <div className="relative z-10 flex flex-col items-start">
                  <div className="flex items-center gap-2 mb-2">
                      <Crown size={20} className="text-yellow-400 fill-yellow-400" />
                      <span className="font-bold text-yellow-400 uppercase text-xs tracking-wider">IDIOMEI PRO</span>
                  </div>
                  <h3 className="font-bold text-lg mb-1">Evolua 3x mais rápido</h3>
                  <p className="text-indigo-100 text-sm mb-4">Vidas ilimitadas, sem anúncios e IA exclusiva.</p>
                  <button 
                    onClick={onNavigateToPlans}
                    className="bg-white text-indigo-600 font-bold py-2 px-6 rounded-xl shadow-md active:scale-95 transition-transform w-full"
                  >
                      Ver Planos
                  </button>
              </div>
              {/* Background decorative elements */}
              <div className="absolute -right-6 -bottom-6 bg-white/10 w-32 h-32 rounded-full blur-2xl"></div>
          </div>
      ) : (
          <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-lg mb-8 flex justify-between items-center">
              <div>
                  <p className="text-slate-400 text-xs font-bold uppercase mb-1">Plano Atual</p>
                  <p className="font-bold text-lg text-white flex items-center gap-2">
                      IDIOMEI PRO <Crown size={16} className="text-yellow-400 fill-yellow-400" />
                  </p>
                  <p className="text-slate-400 text-xs mt-1">Renova em 25/11/2024</p>
              </div>
              <button 
                onClick={() => setShowSubscriptionModal(true)}
                className="text-sm font-bold text-white bg-slate-800 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-700"
              >
                  Gerenciar
              </button>
          </div>
      )}

      {/* Menu Options */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-6">
          <button 
            onClick={() => {
                setEditName(user.name);
                setPreviewAvatar(user.avatarUrl);
                setShowEditModal(true);
            }}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
          >
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Edit3 size={18} /></div>
                  <span className="font-bold text-slate-700">Editar Perfil</span>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
          </button>

          <button 
            onClick={handleEnableNotifications}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
          >
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Bell size={18} /></div>
                  <span className="font-bold text-slate-700">Ativar Lembretes Diários</span>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
          </button>
          
          <button 
            onClick={() => setShowSubscriptionModal(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
          >
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><CreditCard size={18} /></div>
                  <span className="font-bold text-slate-700">Histórico de Assinatura</span>
              </div>
              <ChevronRight size={18} className="text-slate-300" />
          </button>

          <button 
            onClick={handleSignOut}
            className="w-full flex items-center justify-between p-4 hover:bg-red-50 transition-colors group"
          >
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-50 rounded-lg text-red-500 group-hover:bg-red-100 transition-colors"><LogOut size={18} /></div>
                  <span className="font-bold text-red-500">Sair da Conta</span>
              </div>
          </button>
      </div>
      
      <p className="text-center text-xs text-slate-400 font-bold mb-8">IDIOMEI v1.0.3</p>
    </div>
  );
};
