
import { createClient } from '@supabase/supabase-js';

// Função robusta para capturar variáveis de ambiente em diferentes bundlers (Vite, Next.js, CRA)
const getEnv = (key: string): string | undefined => {
  // 1. Tentar import.meta.env (Padrão Vite)
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    const viteKey = `VITE_${key}`; // Ex: VITE_SUPABASE_URL
    // @ts-ignore
    if (import.meta.env[viteKey]) return import.meta.env[viteKey];
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
  }

  // 2. Tentar process.env (Padrão Next.js, CRA, Node)
  // @ts-ignore
  if (typeof process !== 'undefined' && process.env) {
    // @ts-ignore
    const nextKey = `NEXT_PUBLIC_${key}`; // Ex: NEXT_PUBLIC_SUPABASE_URL
    // @ts-ignore
    const reactKey = `REACT_APP_${key}`; // Ex: REACT_APP_SUPABASE_URL
    // @ts-ignore
    if (process.env[nextKey]) return process.env[nextKey];
    // @ts-ignore
    if (process.env[reactKey]) return process.env[reactKey];
    // @ts-ignore
    if (process.env[key]) return process.env[key];
  }
  
  return undefined;
};

// --- CONFIGURAÇÃO ---

// Chaves de Fallback (Demonstração)
// Se você configurar as variáveis de ambiente no seu host, elas terão prioridade sobre estas.
const DEMO_URL = 'https://kolhqdmvezxahppeehvr.supabase.co';
const DEMO_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvbGhxZG12ZXp4YWhwcGVlaHZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNjY5MzksImV4cCI6MjA4MDk0MjkzOX0.n_pI2kSnXHftGkQbQjVtPilBrIx2B9s76pp_0RXtBuI';

// Recupera URL e Key (Ambiente > Demo)
const supabaseUrl = getEnv('SUPABASE_URL') || DEMO_URL;
const supabaseAnonKey = getEnv('SUPABASE_ANON_KEY') || DEMO_KEY;

export const isSupabaseConfigured = supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('placeholder');

if (!isSupabaseConfigured) {
  console.warn('⚠️ IDIOMEI: Chaves do Supabase não detectadas ou inválidas.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
