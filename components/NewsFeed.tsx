
import React, { useState, useEffect } from 'react';
import { fetchTechNews } from '../services/geminiService';

interface NewsFeedProps {
  isPremium: boolean;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ isPremium }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ text: string, sources: any[] } | null>(null);

  const handleFetch = async (q: string = "Summarize the major AI breakthroughs in the last 48 hours") => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetchTechNews(q);
      setData(res);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetch();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-brand-500/10 rounded-2xl">
            <span className="text-2xl">📰</span>
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Global Intelligence Feed</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Real-time grounded summaries from the Nexus AI grounding engine.</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Query specific neural signals..."
            className="flex-1 md:w-64 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 text-gray-900 dark:text-white font-medium"
          />
          <button 
            onClick={() => handleFetch(query || undefined)}
            disabled={loading}
            className="bg-brand-600 hover:bg-brand-500 disabled:bg-gray-400 px-6 py-2 rounded-xl text-sm transition-all text-white font-black uppercase tracking-widest shadow-lg shadow-brand-600/20 flex items-center gap-2 group"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <svg className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
            <span>{loading ? 'Syncing...' : 'Update'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass p-10 rounded-[40px] min-h-[500px] border-t-8 border-brand-600/20 relative">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-6">
              <div className="w-16 h-16 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
              <div className="text-center">
                <p className="text-brand-500 font-black uppercase tracking-[0.2em] text-xs animate-pulse">Scanning Global Neural Streams</p>
                <p className="text-gray-400 text-[10px] mt-2 font-bold uppercase tracking-widest">Grounding verification in progress...</p>
              </div>
            </div>
          ) : data ? (
            <>
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <div className={`text-gray-800 dark:text-gray-100 leading-relaxed whitespace-pre-wrap text-xl font-medium ${!isPremium ? 'blur-sm select-none pointer-events-none' : ''}`}>
                  {data.text}
                </div>
              </div>
              
              {!isPremium && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/10 dark:bg-black/20 backdrop-blur-[2px] rounded-[40px] p-10 text-center">
                  <div className="glass p-8 rounded-3xl border border-brand-500/30 max-w-sm shadow-2xl">
                    <span className="text-4xl block mb-4">🔒</span>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Restricted Intelligence</h3>
                    <p className="text-sm text-gray-500 mb-6 font-medium leading-relaxed">Prime Access required to synthesize global intelligence feeds. Deep grounding is a high-compute operation.</p>
                    <button className="bg-brand-600 text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest animate-pulse">Upgrade Identity</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-center text-gray-400 italic">No news data available.</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass p-8 rounded-[40px] border border-gray-200 dark:border-white/10">
            <div className="flex items-center justify-between mb-6 border-b border-gray-100 dark:border-white/5 pb-2">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">Verified Grounding Points</h3>
              {loading && <div className="w-2 h-2 bg-brand-500 rounded-full animate-ping"></div>}
            </div>
            <div className={`space-y-4 ${!isPremium || loading ? 'opacity-30 grayscale pointer-events-none' : ''}`}>
              {data?.sources.map((source, i) => (
                <a 
                  key={i}
                  href={isPremium ? source.url : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 transition-all group ${isPremium ? 'hover:border-brand-500/30 active:scale-95 hover:shadow-lg' : 'cursor-not-allowed'}`}
                >
                  <p className="text-gray-700 dark:text-gray-200 font-bold group-hover:text-brand-600 dark:group-hover:text-white transition-colors text-sm line-clamp-2 leading-tight uppercase tracking-tight">{source.title}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 truncate font-mono font-bold uppercase tracking-tighter">
                      {new URL(source.url).hostname}
                    </span>
                  </div>
                </a>
              ))}
              {(!data?.sources || data.sources.length === 0) && !loading && (
                <p className="text-xs text-gray-400 italic text-center py-4 uppercase tracking-widest font-black">Direct sources are being aggregated.</p>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-600 to-amber-600 p-8 rounded-[40px] text-white shadow-xl shadow-brand-600/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20 transform group-hover:rotate-12 transition-transform">
              <span className="text-4xl">🧬</span>
            </div>
            <h4 className="font-black uppercase tracking-widest text-[10px] mb-3 opacity-70">Neural Insight</h4>
            <p className="text-sm font-medium leading-relaxed">
              Nexus AI uses recursive grounding to cross-reference academic journals and real-time news APIs for maximum architectural accuracy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsFeed;
