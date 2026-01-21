
import React, { useState } from 'react';
import { generateArchitecture } from '../services/geminiService';
import { ArchitectureResponse } from '../types';

const Architect: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ArchitectureResponse | null>(null);

  const examples = [
    "High-traffic E-commerce with Global CDN & Microservices",
    "Real-time Video Analytics Pipeline using Serverless",
    "Low-latency Multiplayer Game Backend with WebSockets",
    "Decentralized Identity Provider with ZK-Proofs",
    "AI-driven SaaS with Multi-tenant Isolation & Vector DB"
  ];

  const handleBuild = async (isRefining = false) => {
    const input = isRefining ? feedback : prompt;
    if (!input.trim()) return;
    
    setLoading(true);
    try {
      const res = await generateArchitecture(prompt, result || undefined, isRefining ? feedback : undefined);
      setResult(res);
      setFeedback(''); // Clear feedback after refinement
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="glass p-8 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-2xl">🏗️</div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">System Architect</h2>
            <p className="text-gray-500 text-sm">Define requirements, synthesize blueprints.</p>
          </div>
        </div>
        
        <div className="flex flex-col gap-4">
          <div className="space-y-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A real-time collaboration tool like Miro, requiring low latency, high scalability, and support for thousands of concurrent users..."
              className="w-full h-32 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-white/10 rounded-3xl p-6 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600"
            />
            
            <div className="flex flex-wrap gap-2">
              {examples.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(ex)}
                  className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 active:scale-95"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => handleBuild(false)}
            disabled={loading || !prompt}
            className="self-end bg-blue-600 hover:bg-blue-500 disabled:bg-gray-300 dark:disabled:bg-gray-800 text-white px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center gap-3"
          >
            {loading && !result ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : null}
            Generate Neural Blueprint
          </button>
        </div>
      </div>

      {loading && !result && (
        <div className="glass p-16 rounded-[40px] text-center space-y-6">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 border-4 border-blue-600/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="space-y-2">
            <p className="text-blue-600 dark:text-blue-400 font-black uppercase tracking-[0.2em] text-xs">Architecting Stack</p>
            <p className="text-gray-500 text-sm italic">Consulting expert cloud patterns and latency-optimized matrices...</p>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="glass p-10 rounded-[40px] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <span className="text-9xl">🏛️</span>
            </div>
            
            <div className="mb-8">
              <h3 className="text-4xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 tracking-tighter">
                {result.projectName}
              </h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg font-medium">{result.summary}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {result.stack.map((item, idx) => (
                <div key={idx} className="bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/5 p-8 rounded-[32px] hover:border-blue-500/30 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-500">{item.category}</span>
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">{item.name}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{item.reasoning}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.alternatives.map((alt, i) => (
                      <span key={i} className="text-[10px] bg-gray-100 dark:bg-white/5 border border-gray-100 dark:border-white/5 px-2.5 py-1.5 rounded-xl text-gray-500 font-bold">
                        {alt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-10 border-t border-gray-100 dark:border-white/5">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2 text-gray-400">
                <span className="text-lg">📐</span> System Flowchart Definition
              </h4>
              <div className="mono text-xs bg-gray-50 dark:bg-black/40 p-8 rounded-3xl border border-gray-200 dark:border-white/5 leading-loose text-emerald-700 dark:text-emerald-400/90 whitespace-pre-wrap">
                {result.diagramDescription}
              </div>
            </div>

            {/* Iterative Refinement Section */}
            <div className="mt-12 p-8 bg-blue-600/5 rounded-[32px] border border-blue-500/20">
              <h4 className="text-sm font-black text-blue-600 uppercase tracking-widest mb-4">AI Refinement Loop</h4>
              <div className="flex flex-col md:flex-row gap-4">
                <input 
                  type="text"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="e.g., 'Make it more serverless' or 'Switch to AWS'"
                  className="flex-1 bg-white dark:bg-white/10 border border-blue-500/20 rounded-2xl px-6 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:text-white"
                />
                <button
                  onClick={() => handleBuild(true)}
                  disabled={loading || !feedback.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50"
                >
                  {loading ? 'Refining...' : 'Optimize Blueprint'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Architect;
