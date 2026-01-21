
import React from 'react';
import { AppSection } from '../types';

interface SidebarProps {
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  subscriptionTier: string;
  onOpenFeedback: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection, theme, toggleTheme, subscriptionTier, onOpenFeedback }) => {
  const navItems = [
    { id: AppSection.DASHBOARD, label: 'Neural Hub', icon: '🧠' },
    { id: AppSection.IMAGE_LAB, label: 'Visual Lab', icon: '🎨' },
    { id: AppSection.CHAT, label: 'Nexus AI Chat', icon: '💬' },
    { id: AppSection.NEURAL_LINK, label: 'Neural Link', icon: '📡' },
    { id: AppSection.TASKS, label: 'Operations', icon: '🎯' },
    { id: AppSection.ARCHITECT, label: 'Architect', icon: '🏗️' },
    { id: AppSection.NEWS, label: 'Global Intel', icon: '📰' },
    { id: AppSection.TRENDS, label: 'Adoption', icon: '📊' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-20 md:w-64 glass border-r border-gray-200 dark:border-white/10 flex flex-col items-center md:items-stretch py-8 z-50">
      <div className="px-6 mb-12 flex items-center gap-3 group cursor-pointer" onClick={() => setActiveSection(AppSection.DASHBOARD)}>
        <img 
          src="logo.png" 
          alt="Nexus Tech" 
          className="w-10 h-10 object-contain dark:brightness-125 transition-transform duration-300 group-hover:scale-110"
        />
        <div className="hidden md:flex flex-col">
          <span className="text-xl font-black tracking-tighter text-gray-900 dark:text-white leading-none">NEXUS</span>
          <span className="text-[10px] font-black tracking-[0.3em] text-brand-500 uppercase leading-none">TECH AI</span>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-3 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeSection === item.id 
              ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 shadow-sm' 
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
            <span className="hidden md:block font-medium">{item.label}</span>
          </button>
        ))}

        <button
          onClick={() => setActiveSection(AppSection.SUBSCRIPTION)}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group mt-4 border ${
            activeSection === AppSection.SUBSCRIPTION
            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            : subscriptionTier !== 'NONE'
            ? 'bg-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/10'
            : 'text-amber-600/70 dark:text-amber-400/70 border-transparent hover:bg-amber-500/5 hover:text-amber-600 dark:hover:text-amber-400'
          }`}
        >
          <span className="text-xl group-hover:scale-110 transition-transform">
            {subscriptionTier === 'PRIME' ? '👑' : '💎'}
          </span>
          <span className="hidden md:block font-bold tracking-tight">
            {subscriptionTier === 'NONE' ? 'Prime Access' : `${subscriptionTier} ACTIVE`}
          </span>
        </button>
        
        <div className="pt-4 border-t border-gray-100 dark:border-white/5 mt-4">
          <button
            onClick={onOpenFeedback}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white border border-transparent"
          >
            <span className="text-xl">💬</span>
            <span className="hidden md:block font-medium">Feedback</span>
          </button>
        </div>
      </nav>

      <div className="px-4 py-4 space-y-4">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white border border-transparent hover:border-gray-200 dark:hover:border-white/10"
          aria-label="Toggle Theme"
        >
          <span className="text-xl">{theme === 'dark' ? '☀️' : '🌙'}</span>
          <span className="hidden md:block font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <div className="border-t border-gray-200 dark:border-white/10 pt-4 px-2 text-center">
          <p className="hidden md:block text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-widest">
            Neural Engine v3.1.0
          </p>
          {subscriptionTier !== 'NONE' && (
            <div className="hidden md:block mt-1 text-[8px] font-black text-brand-500 uppercase tracking-widest animate-pulse">
              Prime Identity Verified
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
