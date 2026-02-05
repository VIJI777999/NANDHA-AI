
import React, { useState, useRef, useEffect } from 'react';
import { Message } from './types';
import { sendMessageToGemini } from './services/gemini';
import ChatBubble from './components/ChatBubble';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '# Welcome to NANDHA AI\n\nI am your **Engineering Intelligence Hub**. I provide advanced technical support for all engineering streams and detailed information about NPC departments.\n\n**Specialized Support Modules:**\n- **Innovation Day \'26**: Now featuring full guest & dignitary details!\n- **Student Registry**: Search by Name or Reg No.\n- **Departmental Core**: Faculty info for CSE, Agri, and ECE.\n- **Visual Engine**: Technical blueprints and 3D schematics.\n\nHow can I assist your engineering journey today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isImageMode, setIsImageMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (overrideInput?: string, forceVisual?: boolean) => {
    const textToSend = overrideInput || input;
    const activeVisualMode = forceVisual ?? isImageMode;
    
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const { text, imageUrl } = await sendMessageToGemini(textToSend, messages, activeVisualMode);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: text || (imageUrl ? "" : "Neural visualization complete."),
        imageUrl,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Neural core timeout. Please recalibrate your request or check the connection.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (text: string, isImage: boolean = false) => {
    if (isImage) {
      setIsImageMode(true);
      handleSend(text, true);
    } else {
      setInput(text);
      setIsImageMode(false);
    }
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden relative">
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`fixed md:static inset-y-0 left-0 w-80 glass z-50 transition-all duration-500 ease-in-out transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 border-r border-white/5 shadow-2xl`}>
        <div className="flex flex-col h-full">
          <div className="p-8 border-b border-white/5">
            <h1 className="text-xl font-black text-white flex items-center gap-3 tracking-tighter">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border-2 border-indigo-500/50 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)] shrink-0">
                <i className="fas fa-microchip text-2xl text-indigo-400"></i>
              </div>
              NANDHA AI
            </h1>
            <p className="text-[10px] text-indigo-400 mt-2 font-bold uppercase tracking-[0.2em] opacity-80">Engineering Core Unit</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-8">
            {/* Visual Generative Studio */}
            <div>
              <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span> Visual Engine
              </h3>
              <div className="space-y-2">
                <button onClick={() => handleQuickAction("Realistic 3D blueprint of a modern turbine engine, cross-section", true)} className="w-full text-left px-4 py-3 text-sm rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group border border-transparent hover:border-indigo-500/20">
                  <i className="fas fa-atom mr-3 text-purple-500 group-hover:rotate-180 transition-transform duration-700"></i> Tech Blueprint
                </button>
              </div>
            </div>

            {/* Departmental Nodes */}
            <div>
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span> Technical Support
              </h3>
              <div className="space-y-2">
                <button onClick={() => handleQuickAction("Who are the Chief Guests for Innovation Day '26?")} className="w-full text-left px-4 py-3 text-sm rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group border border-transparent hover:border-white/10">
                  <i className="fas fa-users-viewfinder mr-3 text-pink-400"></i> Innovation Day Guests
                </button>
                <button onClick={() => handleQuickAction("Search for a student record by name or Reg No")} className="w-full text-left px-4 py-3 text-sm rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group border border-transparent hover:border-white/10">
                  <i className="fas fa-address-book mr-3 text-amber-400"></i> Student Registry
                </button>
                <button onClick={() => handleQuickAction("List the distinguished faculty and staff of the Computer Science Engineering department")} className="w-full text-left px-4 py-3 text-sm rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group border border-transparent hover:border-white/10">
                  <i className="fas fa-laptop-code mr-3 text-cyan-400"></i> Computer Science
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span> Innovation Hub
              </h3>
              <div className="space-y-2">
                <button onClick={() => handleQuickAction("Details about Innovation Day '26 symposium and prize categories")} className="w-full text-left px-4 py-3 text-sm rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all group border border-transparent hover:border-white/10">
                  <i className="fas fa-award mr-3 text-pink-500"></i> Innovation Day '26
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-white/5 bg-black/20">
             <div className="flex items-center gap-4 group cursor-pointer">
               <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                 <i className="fas fa-user-gear"></i>
               </div>
               <div>
                 <p className="text-xs font-bold text-slate-200 uppercase tracking-tighter">Student Terminal</p>
                 <p className="text-[10px] text-slate-500 uppercase">NPC Node Active</p>
               </div>
             </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full bg-transparent relative">
        <header className="h-20 flex items-center justify-between px-8 bg-black/20 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden text-slate-400 hover:text-white transition-colors p-2"
            >
              <i className="fas fa-bars-staggered text-xl"></i>
            </button>
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 border-2 border-indigo-500/50 flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                  <i className="fas fa-brain text-3xl text-indigo-500"></i>
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)]"></div>
              </div>
              <div>
                <h2 className="text-base font-bold text-white leading-none tracking-tight uppercase">NANDHA AI <span className="text-[10px] text-indigo-400 font-black ml-2 px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">INTELLIGENCE UNIT</span></h2>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Departmental Core Active</span>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4">
             <div className="flex flex-col items-end">
               <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">System Status</span>
               <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mt-1">Operational</span>
             </div>
             <div className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all border ${isImageMode ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-400 glow-effect' : 'bg-white/5 border-transparent text-slate-500'}`}>
                <i className={`fas ${isImageMode ? 'fa-wand-sparkles' : 'fa-terminal'}`}></i>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto px-6 py-10 md:py-16">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-6 animate-fade-in">
                <div className="glass-dark px-6 py-4 rounded-2xl rounded-tl-none border border-white/5 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    </div>
                    {isImageMode && <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest animate-pulse ml-2">Rendering Technical Visualization...</span>}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <footer className="p-6 md:p-8 bg-transparent z-10">
          <div className="max-w-4xl mx-auto relative group">
            <div className={`absolute inset-0 blur-3xl rounded-full transition-all duration-700 ${isImageMode ? 'bg-indigo-600/30 opacity-100' : 'bg-indigo-500/10 opacity-0 group-focus-within:opacity-100'}`}></div>
            
            <div className={`relative glass border transition-all duration-500 rounded-3xl p-2 flex items-center gap-3 shadow-2xl focus-within:bg-black/40 ${isImageMode ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-950/20 shadow-indigo-500/10' : 'border-white/10 focus-within:border-indigo-500/40'}`}>
              <button 
                onClick={() => setIsImageMode(!isImageMode)}
                className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all ${isImageMode ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-500 hover:text-indigo-400 hover:bg-white/5'}`}
                title={isImageMode ? "Switch to Text Mode" : "Activate Visual Engine"}
              >
                <i className={`fas ${isImageMode ? 'fa-atom fa-spin-slow' : 'fa-atom'}`}></i>
                {isImageMode && <span className="absolute -top-1 -right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span></span>}
              </button>
              
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={isImageMode ? "Describe the technical diagram you want to generate..." : "Search for students or ask about Chief Guests..."}
                className="flex-1 bg-transparent py-3 focus:outline-none text-slate-100 placeholder:text-slate-600 text-sm md:text-base font-medium"
              />
              
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className={`w-12 h-12 flex items-center justify-center transition-all active:scale-95 shadow-lg mr-1 rounded-2xl ${isImageMode ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-indigo-900/40' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/40 disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none'}`}
              >
                <i className={`fas ${isLoading ? 'fa-circle-notch fa-spin' : (isImageMode ? 'fa-wand-magic-sparkles' : 'fa-chevron-right')}`}></i>
              </button>
            </div>
            
            <div className="mt-4 flex justify-center gap-6">
               <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest flex items-center gap-2">
                 <i className={`fas fa-microchip ${isLoading ? 'animate-spin' : 'animate-spin-slow'} text-indigo-900`}></i> Engine: {isImageMode ? 'Visual Generative' : 'Technical Core'}
               </span>
               <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest flex items-center gap-2">
                 <i className="fas fa-shield-halved text-indigo-900"></i> Secure NPC Node
               </span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
