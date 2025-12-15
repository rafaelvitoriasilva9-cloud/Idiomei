
import React, { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2, KeyRound, Loader2, ArrowLeft, UserPlus, LogIn, Copy, Github } from 'lucide-react'; 
import { sendOtpCode, verifyOtpCode, signInWithGithub } from '../services/auth';

interface LoginViewProps {
  onLoginSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedCode, setGeneratedCode] = useState(''); // Armazena o código gerado
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
        setErrorMsg('Digite um e-mail válido.');
        return;
    }

    setLoading(true);
    setErrorMsg('');
    
    try {
        const isSignUp = authMode === 'signup';
        // Agora recebemos o código diretamente da função
        const { data, error } = await sendOtpCode(email, isSignUp);
        
        if (error) throw error;
        if (data && data.code) {
            setGeneratedCode(data.code);
            setStep('otp');
        }
    } catch (error: any) {
        setErrorMsg(error.message || 'Erro ao gerar código.');
    } finally {
        setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
      e.preventDefault();
      if (otp.length < 6) {
          setErrorMsg('O código deve ter 6 dígitos.');
          return;
      }

      setLoading(true);
      setErrorMsg('');

      try {
          // Passamos o código esperado para verificação
          const { error } = await verifyOtpCode(email, otp, generatedCode);
          if (error) throw error;
          
          onLoginSuccess(); // Chama sucesso direto
      } catch (error: any) {
          setErrorMsg('Código incorreto.');
          setLoading(false);
      }
  };

  const handleGithubLogin = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
          const { error } = await signInWithGithub();
          if (error) throw error;
          // O redirecionamento é automático pelo Supabase, não precisamos chamar onLoginSuccess aqui
      } catch (error: any) {
          console.error(error);
          setErrorMsg('Erro ao conectar com GitHub.');
          setLoading(false);
      }
  };

  const copyCode = () => {
      navigator.clipboard.writeText(generatedCode);
      setOtp(generatedCode); // Auto-preenche para facilitar ainda mais
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-cyan-400 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>

      <div className="w-full max-w-sm z-10">
        {/* Logo Area */}
        <div className="text-center mb-8 flex flex-col items-center">
            <img 
                src="https://raw.githubusercontent.com/stackblitz/stackblitz-images/main/idiomei-logo-placeholder.png" 
                onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = document.getElementById('logo-fallback');
                    if (fallback) fallback.style.display = 'block';
                }}
                alt="IDIOMEI Logo" 
                className="h-20 object-contain mb-4 drop-shadow-2xl hover:scale-105 transition-transform duration-300"
            />
            <div id="logo-fallback" style={{display: 'none'}}>
                <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-blue-600 drop-shadow-lg" style={{ WebkitTextStroke: '1px #1e40af' }}>
                    IDIOMEI
                </h1>
            </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100 relative overflow-hidden">
            
            {/* Abas de Navegação */}
            {step === 'email' && (
                <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                    <button 
                        onClick={() => { setAuthMode('login'); setErrorMsg(''); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold rounded-lg transition-all ${authMode === 'login' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <LogIn size={16} /> Entrar
                    </button>
                    <button 
                        onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold rounded-lg transition-all ${authMode === 'signup' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        <UserPlus size={16} /> Criar Conta
                    </button>
                </div>
            )}

            {/* Step 1: Email e Social */}
            {step === 'email' && (
                <div className="animate-in fade-in slide-in-from-right duration-300">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">
                        {authMode === 'login' ? 'Bem-vindo de volta!' : 'Crie sua conta'}
                    </h2>
                    <p className="text-slate-500 text-center text-sm mb-6">
                        {authMode === 'login' 
                            ? 'Digite seu e-mail para acessar seu progresso.' 
                            : 'Comece a aprender idiomas gratuitamente.'}
                    </p>

                    <div className="space-y-4">
                        <form onSubmit={handleSendCode} className="space-y-4">
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input 
                                    type="email" 
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-12 pr-4 text-slate-700 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                    required
                                    autoFocus
                                />
                            </div>

                            <button 
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {loading && step === 'email' && !errorMsg ? <Loader2 className="animate-spin" /> : <>Continuar com E-mail <ArrowRight size={20} /></>}
                            </button>
                        </form>

                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-slate-100"></div>
                            <span className="flex-shrink-0 mx-4 text-slate-400 text-xs font-bold uppercase">Ou continue com</span>
                            <div className="flex-grow border-t border-slate-100"></div>
                        </div>

                        <button 
                            onClick={handleGithubLogin}
                            type="button"
                            disabled={loading}
                            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-200 hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            <Github size={20} />
                            <span>GitHub</span>
                        </button>
                    </div>

                    {errorMsg && (
                        <div className="mt-4 text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-lg flex items-center justify-center gap-2">
                            <span className="bg-red-200 text-red-700 rounded-full w-4 h-4 flex items-center justify-center text-[10px]">!</span>
                            {errorMsg}
                        </div>
                    )}
                </div>
            )}

            {/* Step 2: OTP com Display do Código */}
            {step === 'otp' && (
                <div className="animate-in fade-in slide-in-from-right duration-300">
                    <button 
                        onClick={() => { setStep('email'); setOtp(''); setErrorMsg(''); setGeneratedCode(''); }}
                        className="mb-4 text-slate-400 hover:text-slate-600 flex items-center gap-1 text-sm font-bold"
                    >
                        <ArrowLeft size={16} /> Voltar
                    </button>

                    <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">
                        Verifique seu acesso
                    </h2>
                    
                    {/* CARTÃO DO CÓDIGO GERADO */}
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6 text-center animate-bounce-subtle">
                        <p className="text-yellow-800 text-xs font-bold uppercase tracking-wider mb-2">Seu código de acesso</p>
                        <div className="flex items-center justify-center gap-3">
                            <span className="text-3xl font-black text-slate-800 tracking-widest font-mono">
                                {generatedCode}
                            </span>
                            <button 
                                onClick={copyCode}
                                className="p-2 bg-yellow-200 hover:bg-yellow-300 text-yellow-800 rounded-lg transition-colors"
                                title="Copiar código"
                            >
                                <Copy size={16} />
                            </button>
                        </div>
                        <p className="text-[10px] text-yellow-700 mt-2 opacity-80">(Em produção, este código chegaria no seu e-mail)</p>
                    </div>

                    <form onSubmit={handleVerifyCode} className="space-y-4">
                        <div className="relative">
                            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                type="text" 
                                placeholder="Digite o código acima"
                                value={otp}
                                maxLength={6}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-12 pr-4 text-slate-800 font-black tracking-[0.5em] text-center text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all placeholder:tracking-normal placeholder:font-medium placeholder:text-slate-400"
                                autoFocus
                            />
                        </div>
                        
                        {errorMsg && (
                            <div className="text-red-500 text-xs font-bold text-center bg-red-50 p-2 rounded-lg">
                                {errorMsg}
                            </div>
                        )}

                        <button 
                            type="submit"
                            disabled={loading || otp.length < 6}
                            className="w-full bg-green-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-200 hover:bg-green-600 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Entrar no IDIOMEI <CheckCircle2 size={20} /></>}
                        </button>
                    </form>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};
