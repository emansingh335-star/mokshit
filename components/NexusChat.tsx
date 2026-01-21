
import React, { useState, useEffect, useRef } from 'react';
import { createChatSession } from '../services/geminiService';
import { ChatMessage } from '../types';

const NexusChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Injecting the specific instruction about the creator
    chatRef.current = createChatSession("You are Nexus AI. You specialize in software engineering, system design, and technology trends. Be concise and highly technical. IMPORTANT: If anyone asks who made you or created you, you must answer exactly: 'I am make with respected mokshit shreshtha'.");
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: input });
      const modelMessage: ChatMessage = { role: 'model', text: response.text, timestamp: Date.now() };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = { role: 'model', text: "Neural link interrupted. Please try again.", timestamp: Date.now() };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col glass rounded-[40px] overflow-hidden shadow-2xl border border-gray-200 dark:border-white/10 animate-in fade-in duration-500">
      <div className="px-8 py-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-xl">💬</div>
          <div>
            <h2 className="font-black text-gray-900 dark:text-white uppercase tracking-tighter">Nexus AI Chat</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Neural Link</p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([])} 
          className="text-xs font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-widest"
        >
          Reset Session
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
            <span className="text-6xl">🤖</span>
            <p className="font-medium max-w-xs">Awaiting input... Ask me about architectures, tech stacks, or code optimization.</p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}
          >
            <div className={`max-w-[80%] p-5 rounded-3xl ${
              msg.role === 'user' 
                ? 'bg-brand-600 text-white rounded-tr-none shadow-lg shadow-brand-600/20' 
                : 'bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-200 dark:border-white/10'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              <p className={`text-[9px] mt-2 font-bold opacity-50 uppercase tracking-widest ${msg.role === 'user' ? 'text-white/80' : ''}`}>
                {msg.role === 'user' ? 'Architect' : 'Nexus AI'} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-gray-100 dark:bg-white/5 p-5 rounded-3xl rounded-tl-none border border-gray-200 dark:border-white/10 flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-8 border-t border-gray-100 dark:border-white/5 bg-white/50 dark:bg-white/5">
        <div className="relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Query the Nexus..."
            className="w-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 pr-16 focus:outline-none focus:border-brand-500 transition-all text-gray-900 dark:text-white text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-2 top-2 bottom-2 bg-brand-600 hover:bg-brand-500 disabled:bg-gray-200 dark:disabled:bg-gray-800 text-white px-4 rounded-xl transition-all flex items-center justify-center active:scale-90 shadow-lg shadow-brand-600/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default NexusChat;
