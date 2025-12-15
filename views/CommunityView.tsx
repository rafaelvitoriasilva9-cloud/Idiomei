
import React, { useState, useRef, useEffect } from 'react';
import { Heart, MessageSquare, Repeat, MoreHorizontal, CheckCircle2, Send, Image as ImageIcon, UserPlus, Search, ArrowLeft, Moon, Sun, Loader2 } from 'lucide-react';
import { MOCK_FRIENDS } from '../constants';
import { CommunityPost, Friend, ChatMessage } from '../types';
import { supabase } from '../lib/supabase';
import { getCurrentUser } from '../services/auth';

type Tab = 'feed' | 'friends' | 'chat';

export const CommunityView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('feed');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentUserAvatar, setCurrentUserAvatar] = useState('https://via.placeholder.com/150');
  
  // Chat State
  const [activeChatFriend, setActiveChatFriend] = useState<Friend | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Inicialização
  useEffect(() => {
    fetchPosts();
    fetchCurrentUser();

    // Inscrever-se para atualizações em tempo real
    const channel = supabase
      .channel('public:posts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, (payload) => {
          // Quando um novo post chega, buscamos os dados completos (incluindo perfil do autor)
          // Para simplificar, recarregamos o feed, mas idealmente faríamos um fetch único.
          fetchPosts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchCurrentUser = async () => {
      const user = await getCurrentUser();
      if (user) setCurrentUserAvatar(user.avatarUrl);
  };

  const fetchPosts = async () => {
      setLoadingPosts(true);
      
      // Join posts with profiles
      const { data, error } = await supabase
        .from('posts')
        .select(`
            id, 
            content, 
            language, 
            likes, 
            created_at,
            user_id,
            profiles:user_id ( full_name, avatar_url )
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) {
          const formattedPosts: CommunityPost[] = data.map((item: any) => ({
              id: item.id,
              authorName: item.profiles?.full_name || 'Usuário',
              authorAvatar: item.profiles?.avatar_url || 'https://via.placeholder.com/40',
              content: item.content,
              language: item.language || 'Geral',
              likes: item.likes || 0,
              comments: [], // Implementar comentários seria o próximo passo
              isCorrection: false,
              likedByMe: false
          }));
          setPosts(formattedPosts);
      }
      setLoadingPosts(false);
  };

  // --- FEED ACTIONS ---

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;

    const user = await getCurrentUser();
    if (!user) return;

    const { error } = await supabase.from('posts').insert({
        user_id: user.id,
        content: newPostContent,
        language: user.currentLanguage,
        likes: 0
    });

    if (error) {
        alert("Erro ao publicar.");
        console.error(error);
    } else {
        setNewPostContent('');
        // O realtime cuidará de atualizar a lista
    }
  };

  const toggleLike = async (postId: string, currentLikes: number) => {
    // Otimistic Update
    setPosts(posts.map(post => {
        if (post.id === postId) {
            return { ...post, likes: post.likes + 1, likedByMe: true };
        }
        return post;
    }));

    // DB Update
    await supabase.from('posts').update({ likes: currentLikes + 1 }).eq('id', postId);
  };

  const handleShare = () => {
      alert("Link copiado para a área de transferência!");
  };

  // --- CHAT ACTIONS ---

  const openChat = (friend: Friend) => {
      setActiveChatFriend(friend);
      setActiveTab('chat');
      // Load mock messages for now
      setChatMessages([
          { id: '1', role: 'friend', text: `Oi! Como vão os estudos de ${friend.learning}?`, timestamp: new Date(Date.now() - 3600000) }
      ]);
  };

  const sendChatMessage = () => {
      if (!chatInput.trim()) return;
      const newMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: chatInput, timestamp: new Date() };
      setChatMessages([...chatMessages, newMsg]);
      setChatInput('');
      
      // Simulate reply
      setTimeout(() => {
          const reply: ChatMessage = { 
              id: (Date.now() + 1).toString(), 
              role: 'friend', 
              text: 'Muito legal! Vamos praticar mais tarde.',
              timestamp: new Date() 
          };
          setChatMessages(prev => [...prev, reply]);
      }, 2000);
  };

  useEffect(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);


  // --- RENDERERS ---

  const renderFeed = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
        {/* Create Post */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            <div className="flex gap-3 mb-3">
                <img src={currentUserAvatar} className="w-10 h-10 rounded-full object-cover" alt="Me" />
                <textarea 
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Compartilhe seu progresso..."
                    className="flex-1 bg-slate-50 dark:bg-slate-700 dark:text-slate-100 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 resize-none h-20 transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
            </div>
            <div className="flex justify-between items-center">
                <button className="text-slate-400 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors p-2">
                    <ImageIcon size={20} />
                </button>
                <button 
                    onClick={handleCreatePost}
                    disabled={!newPostContent.trim()}
                    className="bg-blue-500 text-white font-bold text-sm px-4 py-2 rounded-full disabled:opacity-50 hover:bg-blue-600 transition-colors"
                >
                    Publicar
                </button>
            </div>
        </div>

        {loadingPosts && (
            <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
        )}

        {!loadingPosts && posts.length === 0 && (
            <div className="text-center py-10 text-slate-400">
                <p>Nenhum post ainda. Seja o primeiro!</p>
            </div>
        )}

        {posts.map(post => (
            <div key={post.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3">
                        <img src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-600 object-cover" />
                        <div>
                            <div className="flex items-center gap-1">
                                <span className="font-bold text-slate-800 dark:text-slate-100">{post.authorName}</span>
                            </div>
                            <span className="text-xs text-slate-500 dark:text-slate-400">aprendendo {post.language}</span>
                        </div>
                    </div>
                    <MoreHorizontal size={20} className="text-slate-300 dark:text-slate-600 cursor-pointer" />
                </div>

                {post.image && (
                    <img src={post.image} alt="Post content" className="w-full h-48 object-cover rounded-xl mb-3" />
                )}

                <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-xl mb-3 transition-colors">
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-sm whitespace-pre-line">{post.content}</p>
                </div>

                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-700 pt-3 transition-colors">
                    <button 
                        onClick={() => toggleLike(post.id, post.likes)}
                        className={`flex items-center space-x-1 transition-colors ${post.likedByMe ? 'text-red-500' : 'hover:text-red-500'}`}
                    >
                        <Heart size={20} fill={post.likedByMe ? 'currentColor' : 'none'} />
                        <span className="text-sm font-bold">{post.likes}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
                        <MessageSquare size={20} />
                        <span className="text-sm font-bold">{post.comments.length}</span>
                    </button>
                    <button onClick={handleShare} className="hover:text-green-500 transition-colors">
                        <Repeat size={20} />
                    </button>
                </div>
            </div>
        ))}
    </div>
  );

  const renderFriends = () => (
      <div className="space-y-4 animate-in slide-in-from-right duration-300">
          <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="Buscar amigos..." className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500" />
          </div>
          
          <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2">Sugestões para você</h3>
          {MOCK_FRIENDS.map(friend => (
              <div key={friend.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center justify-between transition-colors">
                  <div className="flex items-center gap-3">
                      <div className="relative">
                        <img src={friend.avatar} className="w-12 h-12 rounded-full" alt={friend.name} />
                        {friend.isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>}
                      </div>
                      <div>
                          <h4 className="font-bold text-slate-800 dark:text-slate-100">{friend.name}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Aprende {friend.learning}</p>
                      </div>
                  </div>
                  <div className="flex gap-2">
                      <button onClick={() => openChat(friend)} className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg font-bold text-xs hover:bg-blue-200 dark:hover:bg-blue-900/60 transition-colors">
                          Conversar
                      </button>
                      <button className="p-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                          <UserPlus size={18} />
                      </button>
                  </div>
              </div>
          ))}
      </div>
  );

  const renderChat = () => {
      if (!activeChatFriend) return <div className="text-center p-10 text-slate-400">Selecione um amigo para conversar</div>;

      return (
          <div className="flex flex-col h-[calc(100vh-140px)] bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden animate-in zoom-in duration-300 relative z-20 transition-colors">
              <div className="bg-blue-600 p-4 text-white flex items-center gap-3 shadow-md z-10">
                  <button onClick={() => setActiveTab('friends')} className="hover:bg-blue-700 p-1 rounded-full"><ArrowLeft size={20}/></button>
                  <img src={activeChatFriend.avatar} className="w-8 h-8 rounded-full border border-blue-400" />
                  <span className="font-bold">{activeChatFriend.name}</span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-900 transition-colors">
                  {chatMessages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-none'}`}>
                              {msg.text}
                          </div>
                      </div>
                  ))}
                  <div ref={chatEndRef} />
              </div>

              <div className="p-3 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 transition-colors">
                  <input 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Escreva sua mensagem..."
                    className="flex-1 bg-slate-100 dark:bg-slate-700 dark:text-white rounded-full px-4 py-2 text-sm focus:outline-none transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                  <button onClick={sendChatMessage} className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors">
                      <Send size={18} />
                  </button>
              </div>
          </div>
      );
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
        <div className="pb-24 pt-4 px-4 min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        
        {activeTab !== 'chat' && (
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Comunidade</h2>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsDarkMode(!isDarkMode)}
                        className="p-2 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        title={isDarkMode ? "Modo Claro" : "Modo Escuro"}
                    >
                        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                        <button 
                            onClick={() => setActiveTab('feed')}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'feed' ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
                        >
                            Feed
                        </button>
                        <button 
                            onClick={() => setActiveTab('friends')}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'friends' ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'}`}
                        >
                            Amigos
                        </button>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'feed' && renderFeed()}
        {activeTab === 'friends' && renderFriends()}
        {activeTab === 'chat' && renderChat()}
        
        </div>
    </div>
  );
};
