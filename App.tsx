
import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { TrialBanner } from './components/TrialBanner';
import { HomeView } from './views/HomeView';
import { CommunityView } from './views/CommunityView';
import { TutorView } from './views/TutorView';
import { PlansView } from './views/PlansView';
import { LessonView } from './views/LessonView';
import { OnboardingView } from './views/OnboardingView';
import { ProfileView } from './views/ProfileView';
import { PaymentSuccessView } from './views/PaymentSuccessView';
import { LoginView } from './views/LoginView';
import { User } from './types';
import { getCurrentUser } from './services/auth';
import { supabase } from './lib/supabase';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('home');
  const [isLessonActive, setIsLessonActive] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Contexto da lição atual
  const [lessonContext, setLessonContext] = useState({ topic: '', level: 'Iniciante', journeyId: 1, lessonNum: 1 });
  
  const [successPlan, setSuccessPlan] = useState<string | null>(null);

  const isTrialExpired = user && !user.isPro && user.trialEndsAt && new Date() > new Date(user.trialEndsAt);

  useEffect(() => {
    checkUser();
    checkUrlParams(); 

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN') {
        checkUser();
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setCurrentView('home');
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkUrlParams = () => {
    if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const plan = params.get('plan');
        const action = params.get('action');

        if (plan && (action === 'success' || action === 'welcome')) {
            setSuccessPlan(plan);
            window.history.replaceState({}, '', window.location.pathname);
        }
    }
  };

  const checkUser = async () => {
    try {
      const dbUser = await getCurrentUser();
      if (dbUser) {
        setUser(dbUser);
      } else {
        setUser(null); 
      }
    } catch (e) {
      console.error(e);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = () => {
      checkUser();
  };

  const handleLanguageSelect = async (lang: string) => {
    if (user) {
        const updatedUser = { ...user, currentLanguage: lang };
        setUser(updatedUser);
        await supabase.from('profiles').update({ current_language: lang }).eq('id', user.id);
    }
  };

  const handleCloseSuccess = () => {
      setSuccessPlan(null);
      checkUser(); 
      setCurrentView('home');
  };

  const handleStartLesson = (topic: string, level: string, journeyId: number, lessonNum: number) => {
      setLessonContext({ topic, level, journeyId, lessonNum });
      setIsLessonActive(true);
  };
  
  const handleLessonComplete = async () => {
      if (!user) return;
      
      const newStreak = user.streak > 0 ? user.streak : 1; 
      const newGems = user.gems + 20;

      // Lógica de Progresso (Jornada -> Módulo)
      let nextLesson = user.completedLessonsInJourney + 1;
      let nextJourney = user.currentJourney;
      let nextModule = user.currentModule;

      // Se completou 5 lições na jornada
      if (nextLesson >= 5) {
          nextLesson = 0; // Reseta lições
          nextJourney += 1; // Avança jornada
          
          // Calcula total de jornadas do módulo atual: 7 + (mod-1)*2
          const totalJourneysInModule = 7 + ((nextModule - 1) * 2);

          // Se completou todas as jornadas do módulo
          if (nextJourney > totalJourneysInModule) {
              nextJourney = 1;
              nextModule += 1;
          }
      }

      const updatedUser: User = {
          ...user,
          gems: newGems,
          streak: newStreak,
          currentModule: nextModule,
          currentJourney: nextJourney,
          completedLessonsInJourney: nextLesson
      };
      
      setUser(updatedUser);
      setIsLessonActive(false);

      await supabase.from('profiles').update({
          gems: newGems,
          streak: newStreak,
          current_module: nextModule,
          current_journey: nextJourney,
          completed_lessons_in_journey: nextLesson
      }).eq('id', user.id);
  };

  const handleUpdateProfile = async (name: string, avatarUrl: string) => {
      if (!user) return;
      setUser({ ...user, name, avatarUrl });
      try {
          const { error } = await supabase
            .from('profiles')
            .update({ full_name: name, avatar_url: avatarUrl })
            .eq('id', user.id);
          if (error) throw error;
      } catch (e) {
          console.error("Erro ao atualizar perfil:", e);
      }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-blue-500 text-white font-bold animate-pulse">Carregando IDIOMEI...</div>;

  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  if (!user.currentLanguage) {
      return <OnboardingView onSelectLanguage={handleLanguageSelect} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 max-w-lg mx-auto shadow-2xl overflow-hidden relative border-x border-slate-200">
      
      {successPlan && (
          <PaymentSuccessView planId={successPlan} onContinue={handleCloseSuccess} />
      )}

      {isLessonActive && !isTrialExpired && (
        <LessonView 
            language={user.currentLanguage}
            moduleTopic={lessonContext.topic}
            moduleLevel={lessonContext.level}
            lessonNum={lessonContext.lessonNum}
            onExit={() => setIsLessonActive(false)} 
            onComplete={handleLessonComplete}
        />
      )}

      {!isLessonActive && !successPlan && user.trialEndsAt && !user.isPro && !isTrialExpired && currentView !== 'plans' && (
        <TrialBanner 
            trialEndsAt={user.trialEndsAt} 
            onUpgrade={() => setCurrentView('plans')} 
        />
      )}

      <main className={`${!isLessonActive ? 'block' : 'hidden'}`}>
        {isTrialExpired ? (
            <PlansView isLocked={true} />
        ) : (
            <>
                {currentView === 'home' && (
                    <HomeView 
                        user={user} 
                        onStartLesson={handleStartLesson}
                        onLanguageChange={handleLanguageSelect}
                    />
                )}
                {currentView === 'community' && (
                    <CommunityView />
                )}
                {currentView === 'tutor' && (
                    <TutorView user={user} />
                )}
                {currentView === 'profile' && (
                    <ProfileView 
                        user={user} 
                        onNavigateToPlans={() => setCurrentView('plans')} 
                        onUpdateProfile={handleUpdateProfile}
                    />
                )}
                {currentView === 'plans' && (
                    <PlansView />
                )}
            </>
        )}
      </main>

      {!isLessonActive && !successPlan && !isTrialExpired && (
        <Navigation currentView={currentView === 'plans' ? 'profile' : currentView} setView={setCurrentView} />
      )}
    </div>
  );
}
