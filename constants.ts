
import { Language, CaktoPlan, User, PlanType, UserLevel, CommunityPost, Friend } from './types';

// Base URL do aplicativo
const APP_URL = typeof window !== 'undefined' ? window.location.origin : 'https://app.idiomei.com';

export const LANGUAGES: Language[] = [
  { id: 'es', name: 'Espanhol', code: 'ES', flag: '🇪🇸' },
  { id: 'fr', name: 'Francês', code: 'FR', flag: '🇫🇷' },
  { id: 'de', name: 'Alemão', code: 'DE', flag: '🇩🇪' },
  { id: 'en', name: 'Inglês', code: 'EN', flag: '🇬🇧' },
  { id: 'it', name: 'Italiano', code: 'IT', flag: '🇮🇹' },
  { id: 'ja', name: 'Japonês', code: 'JP', flag: '🇯🇵' },
];

export const CAKTO_PLANS: CaktoPlan[] = [
  {
    id: 'free',
    name: 'Free Trial',
    price: 'Grátis (3 dias)',
    checkoutUrl: `${APP_URL}/?plan=free&action=welcome`,
    features: ['Acesso limitado', 'Barra de progresso básica'],
    successUrl: `${APP_URL}/?plan=free&action=welcome`, 
  },
  {
    id: 'pro',
    name: 'PRO',
    price: 'R$ 29,90/mês',
    checkoutUrl: 'https://pay.cakto.com.br/73xyqdc_685471',
    features: ['Acesso total', 'IA Ilimitada', 'Aulas Offline', 'Sem anúncios'],
    successUrl: `${APP_URL}/?plan=pro&action=success`,
  },
  {
    id: 'pro_plus',
    name: 'PRO PLUS',
    price: 'R$ 199,00/ano',
    checkoutUrl: 'https://pay.cakto.com.br/6n9fsx6_685475',
    features: ['Tudo do PRO', 'Badges Exclusivas', 'Eventos VIP', '2 meses grátis'],
    successUrl: `${APP_URL}/?plan=pro_plus&action=success`,
  },
];

export const MOCK_USER: User = {
  id: 'user_new',
  name: 'Novo Estudante',
  email: 'aluno@idiomei.com',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  currentLanguage: 'Inglês',
  level: UserLevel.BEGINNER,
  streak: 0,
  gems: 0,
  plan: PlanType.FREE,
  trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), 
  isPro: false,
  
  // Progress Update
  currentModule: 1, 
  currentJourney: 1,
  completedLessonsInJourney: 0
};

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: '1',
    authorName: 'Audrey',
    authorAvatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    content: 'Eu grelhei bacon e fritei legumes. Depois da refeição...',
    language: 'Português',
    likes: 24,
    comments: [],
    isCorrection: true,
    correctionFor: 'Eu cozinhei bacon e legumes fritos.',
    likedByMe: false
  },
  {
    id: '2',
    authorName: 'Grace',
    authorAvatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    content: 'Você está em um bar e é a sua vez de pedir bebidas para você e seus amigos.\n\n"Me traen una botella de agua y dos café con leche y azúcar."',
    language: 'Espanhol',
    image: 'https://picsum.photos/400/300',
    likes: 56,
    comments: [
        { id: 'c1', authorName: 'Carlos', content: 'Muy bien! Solo recuerda que es "dos cafés".' }
    ],
    isCorrection: false,
    likedByMe: true
  },
];

export const MOCK_FRIENDS: Friend[] = [
    { id: 'f1', name: 'Jessica Chen', avatar: 'https://randomuser.me/api/portraits/women/33.jpg', learning: 'Inglês', isOnline: true },
    { id: 'f2', name: 'Marco Rossi', avatar: 'https://randomuser.me/api/portraits/men/22.jpg', learning: 'Italiano', isOnline: false },
    { id: 'f3', name: 'Sarah Miller', avatar: 'https://randomuser.me/api/portraits/women/12.jpg', learning: 'Francês', isOnline: true },
];
