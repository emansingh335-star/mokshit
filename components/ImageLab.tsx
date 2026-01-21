
import React, { useState, useEffect, useRef } from 'react';
import { generateImage, generateVideo } from '../services/geminiService';

interface GeneratedAsset {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  type: 'image' | 'video';
  aspectRatio: string;
}

const ImageLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'image' | 'video'>('image');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");
  const [loading, setLoading] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [gallery, setGallery] = useState<GeneratedAsset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<{ url: string, data: string, mimeType: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadingMessages = [
    "Initializing neural rendering pipelines...",
    "Synthesizing visual probability matrices...",
    "Calibrating global compute clusters for Veo...",
    "Grounded textures are being generated...",
    "Compiling cinematic frames...",
    "Finalizing architectural handshake with the vision engine...",
    "Optimizing visual latency for playback..."
  ];

  useEffect(() => {
    let interval: number | undefined;
    if (loading) {
      interval = window.setInterval(() => {
        setLoadingMessageIndex(prev => (prev + 1) % loadingMessages.length);
      }, 5000);
    } else {
      setLoadingMessageIndex(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const base64Data = result.split(',')[1];
      const mimeType = file.type;
      
      // Load image to determine aspect ratio
      const img = new Image();
      img.onload = () => {
        const width = img.width;
        const height = img.height;
        const ratio = width / height;
        
        // Auto-select closest supported aspect ratio
        if (ratio > 1.2) setAspectRatio("16:9");
        else if (ratio < 0.8) setAspectRatio("9:16");
        else setAspectRatio("1:1");

        setReferenceImage({
          url: result,
          data: base64Data,
          mimeType: mimeType
        });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const clearReferenceImage = () => {
    setReferenceImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async (presetPrompt?: string) => {
    const finalPrompt = presetPrompt || prompt;
    if (!finalPrompt.trim() || loading) return;
    setError(null);

    if (activeTab === 'video') {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }

    setLoading(true);
    try {
      let url: string;
      if (activeTab === 'image') {
        url = await generateImage(finalPrompt, aspectRatio, referenceImage ? { data: referenceImage.data, mimeType: referenceImage.mimeType } : undefined);
      } else {
        const videoRatio = aspectRatio === '1:1' ? '16:9' : (aspectRatio as '16:9' | '9:16');
        url = await generateVideo(finalPrompt, videoRatio);
      }

      const newAsset: GeneratedAsset = {
        id: Math.random().toString(36).substr(2, 9),
        url,
        prompt: finalPrompt,
        timestamp: Date.now(),
        type: activeTab,
        aspectRatio: activeTab === 'video' && aspectRatio === '1:1' ? '16:9' : aspectRatio
      };
      setGallery(prev => [newAsset, ...prev]);
    } catch (err: any) {
      console.error("Generation failed:", err);
      if (err.message?.includes("Requested entity was not found")) {
        setError("API Key selection error. Please select a valid paid project API key.");
        await (window as any).aistudio.openSelectKey();
      } else {
        setError(err.message || "Failed to generate visual asset.");
      }
    } finally {
      setLoading(false);
    }
  };

  const generateSample = () => {
    const samplePrompt = "A futuristic cinematic tracking shot of a glowing fiber-optic brain core, data particles flowing through translucent neural pathways, high-tech aesthetic, 4k render.";
    setPrompt(samplePrompt);
    handleGenerate(samplePrompt);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="glass p-10 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <span className="text-9xl">{activeTab === 'image' ? '🎨' : '🎬'}</span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-brand-500/10 rounded-[24px] flex items-center justify-center text-3xl">
              {activeTab === 'image' ? '🎨' : '🎬'}
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Nexus Visual Lab</h2>
              <p className="text-gray-500 font-medium">Generate high-fidelity tech {activeTab === 'image' ? 'illustrations' : 'cinematics'}.</p>
            </div>
          </div>

          <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-2xl border border-gray-200 dark:border-white/10 self-center">
            <button
              onClick={() => { setActiveTab('image'); setAspectRatio('1:1'); }}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'image' 
                  ? 'bg-white dark:bg-brand-500 text-brand-600 dark:text-white shadow-lg' 
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
              }`}
            >
              Static Image
            </button>
            <button
              onClick={() => { setActiveTab('video'); setAspectRatio('16:9'); }}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'video' 
                  ? 'bg-white dark:bg-brand-500 text-brand-600 dark:text-white shadow-lg' 
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
              }`}
            >
              Veo Motion
            </button>
          </div>
        </div>

        {activeTab === 'video' && (
          <div className="mb-8 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-4">
            <span className="text-xl">💡</span>
            <div className="text-xs">
              <p className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest mb-1">Veo Configuration Required</p>
              <p className="text-gray-600 dark:text-gray-300 font-medium leading-relaxed">
                Video generation requires a paid API key from a project with billing enabled. 
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline ml-1 hover:text-amber-500 transition-colors">Billing Documentation</a>.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <div className="flex flex-col gap-4">
            <div className="relative group">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={activeTab === 'image' 
                  ? "e.g., Isometric 3D render of a futuristic cloud data center with glowing blue liquid cooling pipes..." 
                  : "e.g., A cinematic drone shot flying through a neon-lit futuristic motherboard city with data streams flowing..."
                }
                className="w-full h-32 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-3xl p-6 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition-all text-gray-900 dark:text-white placeholder-gray-400"
              />
              
              {activeTab === 'image' && (
                <div className="absolute right-4 bottom-4 flex items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  {referenceImage ? (
                    <div className="flex items-center gap-2 bg-white dark:bg-black/40 p-2 rounded-2xl border border-brand-500/30 shadow-lg animate-in zoom-in duration-300">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-white/10">
                        <img src={referenceImage.url} alt="Reference" className="w-full h-full object-cover" />
                      </div>
                      <button 
                        onClick={clearReferenceImage}
                        className="text-xs font-black text-red-500 hover:text-red-600 px-2"
                      >
                        REMOVE
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 p-3 rounded-2xl border border-gray-200 dark:border-white/10 transition-all flex items-center gap-2 shadow-sm"
                      title="Upload reference image"
                    >
                      <span className="text-lg">🖼️</span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-300">Reference</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex bg-gray-100 dark:bg-white/5 p-1.5 rounded-2xl border border-gray-200 dark:border-white/10">
                {(["1:1", "16:9", "9:16"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    disabled={activeTab === 'video' && ratio === '1:1'}
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      aspectRatio === ratio 
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' 
                        : (activeTab === 'video' && ratio === '1:1')
                          ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed'
                          : 'text-gray-500 dark:text-gray-400 hover:text-brand-500'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>

              <div className="flex gap-4 w-full sm:w-auto">
                {activeTab === 'video' && (
                  <button
                    onClick={generateSample}
                    disabled={loading}
                    className="flex-1 sm:flex-none border-2 border-brand-500 text-brand-600 dark:text-brand-400 hover:bg-brand-500 hover:text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 disabled:opacity-50"
                  >
                    🎬 Sample Cinematic
                  </button>
                )}
                
                <button
                  onClick={() => handleGenerate()}
                  disabled={loading || !prompt.trim()}
                  className="flex-1 sm:flex-none bg-brand-600 hover:bg-brand-500 disabled:bg-gray-200 dark:disabled:bg-gray-800 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-brand-600/20 active:scale-95 flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>{activeTab === 'image' ? 'Synthesizing...' : 'Generating...'}</span>
                    </>
                  ) : (
                    <span>Generate {activeTab === 'image' ? 'Static' : 'Motion'}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold animate-in shake duration-500">
            ⚠️ {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading && (
          <div className="glass aspect-square rounded-[40px] border border-brand-500/20 flex flex-col items-center justify-center p-8 text-center animate-pulse">
            <div className="w-12 h-12 bg-brand-500/10 rounded-full flex items-center justify-center mb-4">
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-[10px] font-black text-brand-500 uppercase tracking-widest mb-2">Architecting Vision</p>
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest italic">{loadingMessages[loadingMessageIndex]}</p>
          </div>
        )}
        
        {gallery.map((asset) => (
          <div 
            key={asset.id}
            className="group relative glass rounded-[40px] overflow-hidden border border-gray-200 dark:border-white/10 transition-all hover:border-brand-500/30 shadow-xl"
          >
            {asset.type === 'image' ? (
              <img 
                src={asset.url} 
                alt={asset.prompt} 
                className="w-full aspect-square object-cover cursor-pointer transition-transform duration-700 group-hover:scale-110"
                onClick={() => setSelectedAsset(asset)}
              />
            ) : (
              <div className="relative aspect-square cursor-pointer overflow-hidden" onClick={() => setSelectedAsset(asset)}>
                <video 
                  src={asset.url} 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                />
                <div className="absolute top-4 right-4 w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white">
                  <span className="text-lg">▶️</span>
                </div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <p className="text-white text-[10px] font-bold uppercase tracking-widest mb-3 line-clamp-1">{asset.prompt}</p>
              <div className="flex justify-between items-center">
                <span className="text-white/50 text-[9px] mono uppercase">{asset.type} • {new Date(asset.timestamp).toLocaleTimeString()}</span>
                <a 
                  href={asset.url} 
                  download={`nexus-${asset.type}-${asset.id}.${asset.type === 'image' ? 'png' : 'mp4'}`}
                  className="bg-white/20 hover:bg-white text-white hover:text-black p-2 rounded-xl transition-all"
                  onClick={e => e.stopPropagation()}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {gallery.length === 0 && !loading && (
        <div className="text-center py-32 glass rounded-[40px] border-2 border-dashed border-gray-200 dark:border-white/10">
          <div className="text-5xl mb-6 opacity-30">📦</div>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Visual Archive is Empty</p>
          <p className="text-gray-500 text-xs mt-2 italic">Prompt the engine to create technical visualizations or cinematic motion.</p>
        </div>
      )}

      {selectedAsset && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-gray-950/90 backdrop-blur-xl animate-in fade-in duration-300"
          onClick={() => setSelectedAsset(null)}
        >
          <div className="relative max-w-5xl w-full max-h-full">
            {selectedAsset.type === 'image' ? (
              <img 
                src={selectedAsset.url} 
                alt={selectedAsset.prompt} 
                className="w-full h-full object-contain rounded-[40px] shadow-2xl border border-white/10"
              />
            ) : (
              <video 
                src={selectedAsset.url} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full object-contain rounded-[40px] shadow-2xl border border-white/10"
              />
            )}
            <div className="absolute top-6 right-6 flex gap-4">
               <a 
                href={selectedAsset.url} 
                download
                className="bg-white/10 hover:bg-white text-white hover:text-black px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all"
                onClick={e => e.stopPropagation()}
              >
                Export Asset
              </a>
              <button className="bg-white/10 hover:bg-red-500 text-white p-3 rounded-2xl transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="absolute bottom-10 left-10 right-10 p-8 glass rounded-[32px] border border-white/10 text-white">
              <h3 className="text-xs font-black uppercase tracking-widest text-brand-400 mb-2">Neural Blueprint Prompt</h3>
              <p className="text-sm font-medium opacity-80">{selectedAsset.prompt}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageLab;
