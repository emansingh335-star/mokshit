
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import TrendRadar from './components/TrendRadar';
import Architect from './components/Architect';
import NewsFeed from './components/NewsFeed';
import TaskTracker from './components/TaskTracker';
import SubscriptionView from './components/SubscriptionView';
import FeedbackModal from './components/FeedbackModal';
import NexusChat from './components/NexusChat';
import NeuralLink from './components/NeuralLink';
import ImageLab from './components/ImageLab';
import { AppSection, TrendData } from './types';
import { analyzeTrends, getExecutiveBriefing } from './services/geminiService';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.DASHBOARD);
  const [subscriptionTier, setSubscriptionTier] = useState<'NONE' | 'STANDARD' | 'PROFESSIONAL' | 'PRIME'>('NONE');
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [loadingTrends, setLoadingTrends] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [briefing, setBriefing] = useState<string>('Processing current market signals...');
  const [loadingBriefing, setLoadingBriefing] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const refreshIntervalRef = useRef<number | null>(null);

  const fetchTrends = useCallback(async (isBackground = false) => {
    if (!isBackground) {
      setLoadingTrends(true);
      setLoadingBriefing(true);
    }
    try {
      const data = await analyzeTrends();
      setTrends(data);
      setLastUpdated(new Date());
      
      const brief = await getExecutiveBriefing(data);
      setBriefing(brief);
    } catch (e) {
      console.error("Failed to load trends", e);
      if (!isBackground) {
        setBriefing("Nexus Tech encountered a sync error. Retrying neural link...");
      }
    } finally {
      if (!isBackground) {
        setLoadingTrends(false);
        setLoadingBriefing(false);
      }
    }
  }, []);

  // Setup auto-live refresh for Neural Hub
  useEffect(() => {
    if (activeSection === AppSection.DASHBOARD) {
      // Refresh every 60 seconds when on the dashboard
      refreshIntervalRef.current = window.setInterval(() => {
        console.log("Nexus Hub: Background Neural Sync Initiated");
        fetchTrends(true);
      }, 60000);
    } else {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    }
    return () => {
      if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current);
    };
  }, [activeSection, fetchTrends]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handlePaymentSuccess = (tier: any) => {
    setSubscriptionTier(tier);
    setActiveSection(AppSection.DASHBOARD);
  };

  const renderContent = () => {
    switch (activeSection) {
      case AppSection.DASHBOARD:
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-5">
                <div className="p-2 glass rounded-2xl shadow-xl shadow-brand-500/10">
                  <img src="logo.png" alt="Nexus Tech" className="w-14 h-14 object-contain dark:brightness-110" />
                </div>
                <div>
                  <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
                    Nexus Tech <span className="text-brand-600 bg-brand-500/10 text-sm px-3 py-1 rounded-full uppercase tracking-widest font-bold">Neural Hub</span>
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">Deep intelligence synthesis across global technology streams.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-4 py-2 rounded-2xl flex items-center gap-3 glass">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${subscriptionTier !== 'NONE' ? 'bg-brand-500' : 'bg-brand-600'}`}></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300">
                    {subscriptionTier !== 'NONE' ? `${subscriptionTier} ACCESS ACTIVE` : 'LIVE FEED ACTIVE'}
                  </span>
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2 space-y-8">
                <TrendRadar 
                  data={trends} 
                  onRefresh={() => fetchTrends()} 
                  isLoading={loadingTrends} 
                  lastUpdated={lastUpdated} 
                />
                <div className="glass p-8 rounded-3xl relative overflow-hidden group border border-gray-200 dark:border-white/5">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <span className="text-6xl">📊</span>
                  </div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Velocity Analytics</h3>
                    <div className="flex items-center gap-2">
                       <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                       <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Streaming Metrics</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Ecosystem Pulse', val: 'Active', color: 'text-brand-600 dark:text-brand-400' },
                      { label: 'Market Velocity', val: '+12.5%', color: 'text-emerald-600 dark:text-emerald-400' },
                      { label: 'Grounding Depth', val: '92.1', color: 'text-purple-600 dark:text-purple-400' },
                      { label: 'Legacy Drag', val: '14%', color: 'text-rose-600 dark:text-rose-400' },
                    ].map((stat, i) => (
                      <div key={i} className="text-center p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/5 transition-all hover:bg-white dark:hover:bg-white/10 shadow-sm">
                        <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{stat.label}</p>
                        <p className={`text-xl font-black ${stat.color}`}>{stat.val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="glass p-8 rounded-3xl border-t-4 border-brand-500 bg-gradient-to-b from-brand-500/5 to-transparent relative">
                  <div className="absolute top-4 right-4 flex items-center gap-1">
                    <span className="text-[8px] font-black text-brand-500 uppercase tracking-widest">Always Live</span>
                    <span className="w-1 h-1 bg-brand-500 rounded-full animate-pulse"></span>
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">🧠</span>
                    <h3 className="font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest text-sm">Nexus Executive Briefing</h3>
                  </div>
                  {loadingBriefing ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-3/4"></div>
                    </div>
                  ) : (
                    <p className="text-md text-gray-700 dark:text-gray-200 leading-relaxed font-medium animate-in fade-in duration-1000">
                      {briefing}
                    </p>
                  )}
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5">
                    <button 
                      onClick={() => setActiveSection(AppSection.ARCHITECT)} 
                      className="w-full bg-brand-600 hover:bg-brand-500 text-white py-3 rounded-2xl text-sm font-bold transition-all shadow-lg shadow-brand-600/20 active:scale-95"
                    >
                      Architect System Now
                    </button>
                  </div>
                </div>

                <div className="glass p-6 rounded-3xl overflow-hidden group border border-gray-200 dark:border-white/5">
                  <h3 className="font-bold mb-4 text-gray-900 dark:text-white flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="text-xs bg-gray-100 dark:bg-white/5 p-1 rounded">🖼️</span> Visual Assets
                    </span>
                    <button 
                      onClick={() => setActiveSection(AppSection.IMAGE_LAB)}
                      className="text-[10px] font-black uppercase text-brand-500 hover:underline"
                    >
                      Lab →
                    </button>
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="aspect-square bg-gray-200 dark:bg-white/5 rounded-2xl animate-pulse"></div>
                    <div className="aspect-square bg-gray-200 dark:bg-white/5 rounded-2xl animate-pulse"></div>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-4 text-center font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Launch Image Lab to Generate</p>
                </div>
              </div>
            </div>
          </div>
        );
      case AppSection.TASKS:
        return <TaskTracker />;
      case AppSection.ARCHITECT:
        return <Architect />;
      case AppSection.CHAT:
        return <NexusChat />;
      case AppSection.NEURAL_LINK:
        return <NeuralLink />;
      case AppSection.IMAGE_LAB:
        return <ImageLab />;
      case AppSection.NEWS:
        return <NewsFeed isPremium={subscriptionTier !== 'NONE'} />;
      case AppSection.SUBSCRIPTION:
        return <SubscriptionView onPaymentSuccess={handlePaymentSuccess} />;
      case AppSection.TRENDS:
        return (
          <div className="p-20 text-center animate-in fade-in duration-700">
            <div className="w-20 h-20 bg-brand-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl animate-bounce">📡</span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Extended Radar</h2>
            <p className="text-gray-500 max-w-md mx-auto italic">
              {subscriptionTier === 'NONE' 
                ? "The adoption velocity matrix is being recalibrated. Full granular visualization available in Prime Access."
                : "Recalibration complete. Neural matrix unlocked for your identity."}
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 selection:bg-brand-500/30 transition-colors duration-300">
      <Sidebar 
        activeSection={activeSection} 
        setActiveSection={setActiveSection} 
        theme={theme} 
        toggleTheme={toggleTheme}
        subscriptionTier={subscriptionTier}
        onOpenFeedback={() => setIsFeedbackOpen(true)}
      />
      
      <main className="flex-1 ml-20 md:ml-64 p-4 md:p-10 transition-all duration-300 overflow-x-hidden">
        <div className="max-w-[1400px] mx-auto">
          {renderContent()}
        </div>
      </main>

      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />

      <div className="fixed bottom-0 right-0 p-4 z-50 pointer-events-none">
        <div className="bg-white/80 dark:bg-brand-600/10 backdrop-blur-md border border-gray-200 dark:border-brand-500/20 px-3 py-1 rounded-full pointer-events-auto shadow-sm">
          <p className="text-[10px] font-black text-brand-600 dark:text-brand-400 mono tracking-tighter uppercase">Nexus Tech v3.1 // {subscriptionTier !== 'NONE' ? 'PREMIUM' : 'NEURAL-READY'}</p>
        </div>
      </div>
    </div>
  );
};

export default App;
