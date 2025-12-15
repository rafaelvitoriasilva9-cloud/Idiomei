
import { supabase } from '../lib/supabase';
import { User, PlanType, UserLevel } from '../types';

const DEMO_STORAGE_KEY = 'idiomei_demo_session';

export const getCurrentUser = async (): Promise<User | null> => {
  // 1. Tenta recuperar sessão simulada (Local Storage)
  const storedSession = typeof window !== 'undefined' ? localStorage.getItem(DEMO_STORAGE_KEY) : null;
  
  if (storedSession) {
      return JSON.parse(storedSession);
  }

  // 2. Fallback: Tenta recuperar sessão real do Supabase
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.user) return null;

  // Lógica de fallback para Supabase real
  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  const meta = session.user.user_metadata;

  return {
    id: session.user.id,
    name: profile?.full_name || meta?.full_name || meta?.name || session.user.email?.split('@')[0] || 'Estudante',
    email: session.user.email!,
    avatarUrl: profile?.avatar_url || meta?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
    currentLanguage: profile?.current_language || 'Inglês',
    level: (profile?.level as UserLevel) || UserLevel.BEGINNER,
    streak: profile?.streak || 0,
    gems: profile?.gems || 0,
    plan: profile?.is_pro ? PlanType.PRO : PlanType.FREE,
    trialEndsAt: profile?.trial_end,
    isPro: profile?.is_pro || false,
    
    // Mapeamento seguro com defaults
    currentModule: profile?.current_module || 1,
    currentJourney: profile?.current_journey || 1,
    completedLessonsInJourney: profile?.completed_lessons_in_journey || 0
  };
};

export const signInWithGithub = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
            redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        }
    });
    return { data, error };
};

export const sendOtpCode = async (email: string, isSignUp: boolean) => {
    const fakeCode = Math.floor(100000 + Math.random() * 900000).toString();
    return { data: { code: fakeCode }, error: null };
}

export const verifyOtpCode = async (email: string, inputCode: string, expectedCode: string) => {
    if (inputCode !== expectedCode) {
        return { error: { message: 'Código incorreto.' } };
    }

    const mockUser: User = {
        id: btoa(email),
        name: email.split('@')[0],
        email: email,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        currentLanguage: 'Inglês',
        level: UserLevel.BEGINNER,
        streak: 1,
        gems: 50,
        plan: PlanType.FREE,
        trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        isPro: false,
        currentModule: 1,
        currentJourney: 1,
        completedLessonsInJourney: 0
    };

    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(mockUser));

    try {
        await supabase.from('profiles').upsert({
            id: mockUser.id,
            email: email,
            full_name: mockUser.name,
            avatar_url: mockUser.avatarUrl
        });
    } catch (e) {
        console.warn("Modo Offline: Perfil salvo apenas localmente.");
    }

    return { data: mockUser, error: null };
}

export const signOut = async () => {
    localStorage.removeItem(DEMO_STORAGE_KEY);
    return await supabase.auth.signOut();
}
