import React, { useState, useEffect, useRef } from 'react';
import { GeminiChat } from './components/GeminiChat';
import { ModelType, AppMode, Theme, ChatSession, ChatMessage, Language } from './types';
import { 
  BrainCircuit, Zap, MessageCircleQuestion, Layers, 
  Microscope, GraduationCap, KeyRound, Bot, Terminal, 
  Image as ImageIcon, Sun, Moon, Menu, Plus, Settings, 
  HelpCircle, History, ChevronDown, Trash2, MessageSquare, X,
  Stethoscope, Languages, Activity, BookOpen
} from 'lucide-react';

const translations = {
  en: {
    newChat: "New Chat",
    recent: "Recent",
    modes: "Modes",
    theme: { light: "Light Mode", dark: "Dark Mode" },
    settings: "Settings / API Key",
    delete: "Delete?",
    appTitle: "Humata",
    items: {
      summary: "Summarizer",
      qa: "Q & A",
      research: "Research",
      images: "Image Gen",
      quiz: "Quiz",
      medical: "Medical Student",
      doctor: "The Doctor",
      science: "Scientific Solver"
    }
  },
  ar: {
    newChat: "محادثة جديدة",
    recent: "المحادثات الأخيرة",
    modes: "الأوضاع",
    theme: { light: "الوضع النهاري", dark: "الوضع الليلي" },
    settings: "الإعدادات / مفتاح API",
    delete: "حذف؟",
    appTitle: "Humata",
    items: {
      summary: "التلخيص والدردشة",
      qa: "الأسئلة والإجابات",
      research: "البحث العلمي",
      images: "توليد الصور",
      quiz: "الاختبارات",
      medical: "طالب الطب",
      doctor: "الدكتور",
      science: "المساعد العلمي"
    }
  }
};

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') return (localStorage.getItem('humata_theme') as Theme) || 'dark';
    return 'dark';
  });
  const [lang, setLang] = useState<Language>(() => {
    if (typeof window !== 'undefined') return (localStorage.getItem('humata_lang') as Language) || 'ar';
    return 'ar';
  });
  const [activeTab, setActiveTab] = useState<AppMode>('summary');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [model, setModel] = useState<ModelType>(ModelType.GEMINI_3_PRO);
  const [useSearch, setUseSearch] = useState(true);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try { return JSON.parse(localStorage.getItem('humata_sessions') || '[]'); } catch { return []; }
  });
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => localStorage.getItem('humata_current_session'));
  const [longPressId, setLongPressId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    localStorage.setItem('humata_sessions', JSON.stringify(sessions));
    localStorage.setItem('humata_theme', theme);
    localStorage.setItem('humata_lang', lang);
    if (currentSessionId) localStorage.setItem('humata_current_session', currentSessionId);
    else localStorage.removeItem('humata_current_session');
  }, [sessions, theme, lang, currentSessionId]);

  useEffect(() => {
    if (sessions.length === 0 && !currentSessionId) startNewChat('summary');
    else if (currentSessionId) {
      const session = sessions.find(s => s.id === currentSessionId);
      if (session) setActiveTab(session.mode);
    }
  }, []);

  const startNewChat = (mode: AppMode) => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: lang === 'ar' ? 'محادثة جديدة' : 'New Chat',
      messages: [],
      mode: mode,
      timestamp: Date.now(),
    };
    setSessions(prev => [newSession, ...prev.filter(s => s.messages.length > 0)]);
    setCurrentSessionId(newId);
    setActiveTab(mode);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSelectSession = (id: string) => {
    const session = sessions.find(s => s.id === id);
    if (session) {
      setCurrentSessionId(id);
      setActiveTab(session.mode);
      if (window.innerWidth < 768) setIsSidebarOpen(false);
    }
  };

  const updateMessages = (newMessages: ChatMessage[]) => {
    if (!currentSessionId) return;
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        let newTitle = s.title;
        if ((s.title === 'New Chat' || s.title === 'محادثة جديدة') && newMessages.length > 0) {
          const firstUserMsg = newMessages.find(m => m.role === 'user');
          if (firstUserMsg) newTitle = firstUserMsg.text.slice(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '');
        }
        return { ...s, messages: newMessages, title: newTitle };
      }
      return s;
    }));
  };

  const deleteSession = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSessions(prev => {
      const newSessions = prev.filter(s => s.id !== id);
      if (currentSessionId === id) {
        if (newSessions.length > 0) {
           setTimeout(() => { setCurrentSessionId(newSessions[0].id); setActiveTab(newSessions[0].mode); }, 0);
        } else {
           setTimeout(() => startNewChat('summary'), 0);
        }
      }
      return newSessions;
    });
    setLongPressId(null);
  };

  const handleMouseDown = (id: string) => { timerRef.current = setTimeout(() => setLongPressId(id), 600); };
  const handleMouseUp = () => { if (timerRef.current) clearTimeout(timerRef.current); };
  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  const toggleLang = () => setLang(prev => prev === 'en' ? 'ar' : 'en');
  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) await aistudio.openSelectKey();
  };
  const getCurrentSessionMessages = () => currentSessionId ? (sessions.find(s => s.id === currentSessionId)?.messages || []) : [];
  const t = translations[lang];
  
  const menuItems = [
    { id: 'summary', label: t.items.summary, icon: Layers },
    { id: 'qa', label: t.items.qa, icon: MessageCircleQuestion },
    { id: 'research', label: t.items.research, icon: Microscope },
    { id: 'images', label: t.items.images, icon: ImageIcon },
    { id: 'quiz', label: t.items.quiz, icon: GraduationCap },
    { id: 'medical', label: t.items.medical, icon: Stethoscope },
    { id: 'doctor', label: t.items.doctor, icon: Activity },
    { id: 'science', label: t.items.science, icon: BookOpen },
  ];

  return (
    <div className={`flex h-screen w-full transition-colors duration-300 ${theme === 'light' ? 'bg-white text-gray-900' : 'bg-[#131314] text-gray-100'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 ease-in-out ${lang === 'ar' ? 'border-l' : 'border-r'} ${isSidebarOpen ? 'w-[280px]' : 'w-0'} ${theme === 'light' ? 'bg-[#f0f4f9] border-transparent' : 'bg-[#1e1f20] border-transparent'} overflow-hidden z-30 relative`}>
        <div className="p-4 flex flex-col h-full">
          <div className="flex items-center justify-start mb-6">
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 rounded-full hover:bg-gray-500/10 transition-colors"><Menu className="w-5 h-5" /></button>
          </div>
          <button onClick={() => startNewChat('summary')} className={`flex items-center gap-3 px-4 py-3 rounded-full mb-6 transition-all shadow-sm ${theme === 'light' ? 'bg-[#dde3ea] text-gray-700 hover:bg-[#d0d7de]' : 'bg-[#282a2c] text-gray-200 hover:bg-[#37393b]'}`}>
            <Plus className="w-5 h-5" /><span className="text-sm font-medium">{t.newChat}</span>
          </button>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="mb-6">
               <div className="px-2 mb-2 text-xs font-medium opacity-60">{t.modes}</div>
               <div className="space-y-1">
                 {menuItems.map((item) => (
                   <button key={item.id} onClick={() => startNewChat(item.id as AppMode)} className={`w-full flex items-center gap-3 px-3 py-2 rounded-full text-sm font-medium transition-colors ${theme === 'light' ? 'hover:bg-gray-200 text-gray-700' : 'hover:bg-[#282a2c] text-gray-300'} ${activeTab === item.id ? (theme === 'light' ? 'bg-gray-200' : 'bg-[#37393b]') : ''}`}>
                     <item.icon className="w-4 h-4" /><span className="truncate">{item.label}</span>
                   </button>
                 ))}
               </div>
            </div>
            {sessions.filter(s => s.messages.length > 0).length > 0 && (
              <div>
                <div className="px-2 mb-2 text-xs font-medium opacity-60">{t.recent}</div>
                <div className="space-y-1">
                  {sessions.filter(s => s.messages.length > 0).map((session) => (
                    <div key={session.id} className={`relative group w-full rounded-full transition-colors ${session.id === currentSessionId ? (theme === 'light' ? 'bg-[#d3e3fd] text-gray-900' : 'bg-[#004a77] text-blue-100') : (theme === 'light' ? 'hover:bg-gray-200 text-gray-700' : 'hover:bg-[#282a2c] text-gray-300')}`} onMouseDown={() => handleMouseDown(session.id)} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onClick={() => handleSelectSession(session.id)}>
                      <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium overflow-hidden">
                        <MessageSquare className="w-4 h-4 flex-shrink-0" /><span className={`truncate flex-1 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{session.title}</span>
                      </button>
                      {longPressId === session.id && (
                        <div className="absolute inset-0 bg-red-600/90 rounded-full flex items-center justify-center animate-fadeIn z-10">
                           <button onClick={(e) => deleteSession(session.id, e)} className="text-white flex items-center gap-2 text-xs font-bold"><Trash2 className="w-4 h-4" /> {t.delete}</button>
                           <button onClick={(e) => { e.stopPropagation(); setLongPressId(null); }} className="absolute right-3 text-white/50 hover:text-white"><X className="w-3 h-3" /></button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="mt-auto pt-4 border-t border-gray-500/10 space-y-1">
            <button onClick={toggleTheme} className={`w-full flex items-center gap-3 px-3 py-2 rounded-full text-sm font-medium transition-colors ${theme === 'light' ? 'hover:bg-gray-200' : 'hover:bg-[#282a2c]'}`}>
               {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}<span>{theme === 'dark' ? t.theme.light : t.theme.dark}</span>
            </button>
             <button onClick={handleSelectKey} className={`w-full flex items-center gap-3 px-3 py-2 rounded-full text-sm font-medium transition-colors ${theme === 'light' ? 'hover:bg-gray-200' : 'hover:bg-[#282a2c]'}`}>
               <Settings className="w-4 h-4" /><span>{t.settings}</span>
            </button>
             <div className="px-3 py-2 text-[10px] opacity-50 text-center">Humata AI © 2025</div>
          </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col h-full relative min-w-0">
        <header className={`flex items-center justify-between px-4 py-3 z-20 ${theme === 'light' ? 'bg-white' : 'bg-[#131314]'}`}>
          <div className="flex items-center gap-2">
            {!isSidebarOpen && <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-full hover:bg-gray-500/10 transition-colors"><Menu className="w-5 h-5" /></button>}
            <span className={`text-xl font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>{t.appTitle}</span>
            <div className="relative ml-2">
              <button onClick={() => setShowModelMenu(!showModelMenu)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${theme === 'light' ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-300 hover:bg-[#282a2c]'}`}><span>{model}</span><ChevronDown className="w-3 h-3 opacity-50" /></button>
              {showModelMenu && (
                <div className={`absolute top-full ${lang === 'ar' ? 'right-0' : 'left-0'} mt-2 w-48 rounded-lg shadow-xl border z-50 overflow-hidden ${theme === 'light' ? 'bg-white border-gray-200' : 'bg-[#1e1f20] border-gray-700'}`}>
                  {[ModelType.GEMINI_3_PRO, ModelType.GPT_4O, ModelType.GROK, ModelType.COPILOT].map((opt) => (
                    <button key={opt} onClick={() => { setModel(opt); setShowModelMenu(false); }} className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-500/10 ${model === opt ? (theme === 'light' ? 'bg-blue-50 text-blue-600' : 'bg-blue-900/20 text-blue-300') : ''}`}>{opt}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button 
            onClick={toggleLang}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-300 group overflow-hidden ${theme === 'light' ? 'bg-white border-gray-200 text-gray-700 shadow-sm hover:shadow-md hover:border-blue-300' : 'bg-[#1e1f20] border-gray-700 text-gray-200 shadow-sm hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] hover:border-blue-500/50'}`}
          >
             <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <Languages className="w-4 h-4 group-hover:text-blue-500 transition-colors" />
            <span className="group-hover:text-blue-500 transition-colors">{lang === 'en' ? 'العربية' : 'English'}</span>
          </button>
        </header>
        <div className="flex-1 relative overflow-hidden">
          <GeminiChat key={currentSessionId} model={model} useSearch={useSearch} mode={activeTab} theme={theme} lang={lang} messages={getCurrentSessionMessages()} onMessagesChange={updateMessages} />
        </div>
      </main>
    </div>
  );
};

export default App;