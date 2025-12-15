
import React, { useState, useEffect, useRef } from 'react';
import { Send, Volume2 } from 'lucide-react';
import { generateTutorResponse } from '../services/geminiService';
import { ChatMessage, User } from '../types';
import { speak } from '../services/audio';

interface TutorViewProps {
    user: User;
}

export const TutorView: React.FC<TutorViewProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const initialMessage = `Olá, ${user.name}! Sou seu tutor de ${user.currentLanguage}. Sobre o que quer falar hoje? (Vou falar em ${user.currentLanguage})`;
    
    setMessages([
        { id: Date.now().toString(), role: 'model', text: initialMessage }
    ]);
  }, [user.currentLanguage, user.name]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(m => ({ role: m.role, text: m.text }));
    const responseText = await generateTutorResponse(userMsg.text, history, user.currentLanguage);
    
    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText };
    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]"> 
      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-4 text-white shadow-md flex justify-between items-center">
        <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
                🤖 Tutor AI 
                <span className="bg-white/20 text-xs px-2 py-0.5 rounded-full">BETA</span>
            </h2>
            <p className="text-blue-100 text-xs mt-1">Pratique {user.currentLanguage}. Eu corrijo seus erros!</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 shadow-sm relative group ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white rounded-tr-none'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none pr-10'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.text}</p>
              {msg.role === 'model' && (
                  <button 
                    onClick={() => speak(msg.text, user.currentLanguage)}
                    className="absolute right-2 bottom-2 text-slate-300 hover:text-blue-500 transition-colors p-1"
                  >
                      <Volume2 size={18} />
                  </button>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
            <div className="flex justify-start">
                <div className="bg-slate-200 rounded-full px-4 py-2 animate-pulse">
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t border-slate-200 p-4 pb-24">
        <div className="relative flex items-center">
            <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Escreva em ${user.currentLanguage}...`}
            className="w-full bg-slate-100 border-none rounded-full py-3 pl-4 pr-12 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button 
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="absolute right-2 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 disabled:opacity-50 transition-all"
            >
                <Send size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};
