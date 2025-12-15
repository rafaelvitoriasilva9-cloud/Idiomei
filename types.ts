
export enum PlanType {
  FREE = 'FREE',
  PRO = 'PRO',
  PRO_PLUS = 'PRO_PLUS',
}

export enum UserLevel {
  BEGINNER = 'A1 - Iniciante',
  INTERMEDIATE = 'B1 - Intermediário',
  ADVANCED = 'C1 - Avançado',
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  currentLanguage: string;
  level: UserLevel;
  streak: number;
  gems: number;
  plan: PlanType;
  trialEndsAt: string; // ISO Date string
  isPro: boolean;
  
  // Progress Structure
  currentModule: number; // Módulo (1, 2, 3...)
  currentJourney: number; // Jornada dentro do módulo (1 a N)
  completedLessonsInJourney: number; // Quantas lições fez na jornada atual (0 a 5)
}

export interface Language {
  id: string;
  name: string;
  flag: string; // Emoji or image URL
  code: string;
}

export interface Comment {
  id: string;
  authorName: string;
  content: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  language: string;
  likes: number;
  comments: Comment[];
  isCorrection: boolean;
  correctionFor?: string;
  image?: string;
  likedByMe?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'friend';
  text: string;
  timestamp?: Date;
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  learning: string;
  isOnline: boolean;
}

export interface CaktoPlan {
  id: string;
  name: string;
  price: string;
  checkoutUrl: string;
  features: string[];
  successUrl: string;
}

// Interfaces para Lições Dinâmicas
export interface LessonStep0 {
    type: 'translate' | 'listen' | 'speak';
    instruction: string;
    targetSentence: string;
    translation: string;
    availableWords: string[]; // Usado para translate
}

export interface LessonStep1 {
    targetSentence: string;
    avatarSeed: string;
}

export interface LessonData {
    type: string;
    step0: LessonStep0;
    step1: LessonStep1;
}
