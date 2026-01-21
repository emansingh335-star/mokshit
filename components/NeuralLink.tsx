
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

const NeuralLink: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<{role: 'user' | 'nexus', text: string}[]>([]);
  const [latencyStatus, setLatencyStatus] = useState<'IDLE' | 'SAMPLING' | 'THINKING' | 'REPLYING'>('IDLE');
  const [liveCaption, setLiveCaption] = useState<{ text: string, role: 'user' | 'nexus' } | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
  
  const visualizerRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const captionTimeoutRef = useRef<number | null>(null);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const drawVisualizer = () => {
    if (!visualizerRef.current || !analyserRef.current) return;
    const canvas = visualizerRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyserRef.current!.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 3;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height * 1.5;
        ctx.fillStyle = isActive ? `rgba(245, 158, 11, ${dataArray[i] / 255 + 0.1})` : 'rgba(99, 102, 241, 0.2)';
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
    };
    render();
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (captionTimeoutRef.current) {
      clearTimeout(captionTimeoutRef.current);
    }
    
    setIsActive(false);
    setLatencyStatus('IDLE');
    setLiveCaption(null);

    for (const source of sourcesRef.current) {
      try { source.stop(); } catch(e) {}
    }
    sourcesRef.current.clear();
  };

  const handleTranscription = (text: string, role: 'user' | 'nexus') => {
    setLiveCaption(prev => {
      if (prev && prev.role === role) {
        return { ...prev, text: prev.text + text };
      }
      return { text, role };
    });

    if (captionTimeoutRef.current) clearTimeout(captionTimeoutRef.current);
    captionTimeoutRef.current = window.setTimeout(() => {
      setLiveCaption(null);
    }, 4000);

    setTranscripts(prev => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        return [...prev.slice(0, -1), { ...last, text: last.text + text }];
      }
      return [...prev, { role, text }];
    });
  };

  const startSession = async () => {
    setError(null);
    setTranscripts([]);
    setLatencyStatus('SAMPLING');
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const outCtx = audioContextRef.current;
      const inCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

      analyserRef.current = outCtx.createAnalyser();
      analyserRef.current.fftSize = 128;
      analyserRef.current.connect(outCtx.destination);

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            const source = inCtx.createMediaStreamSource(audioStream);
            const scriptProcessor = inCtx.createScriptProcessor(2048, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              const pcmData = encode(new Uint8Array(int16.buffer));
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: { data: pcmData, mimeType: 'audio/pcm;rate=16000' } });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inCtx.destination);
            drawVisualizer();
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              setLatencyStatus('REPLYING');
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(analyserRef.current!);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setLatencyStatus('SAMPLING');
              };
            }

            if (message.serverContent?.outputTranscription) {
              handleTranscription(message.serverContent.outputTranscription.text, 'nexus');
            }

            if (message.serverContent?.inputTranscription) {
              handleTranscription(message.serverContent.inputTranscription.text, 'user');
            }

            if (message.serverContent?.turnComplete) {
              setLiveCaption(null);
            }

            if (message.serverContent?.interrupted) {
              for (const s of sourcesRef.current) {
                try { s.stop(); } catch(e) {}
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setLatencyStatus('SAMPLING');
              setLiveCaption(null);
            }
          },
          onerror: (e) => {
            console.error("Live API Error:", e);
            setError("Network error: Link severed or API connection failed.");
            stopSession();
          },
          onclose: () => stopSession()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are Nexus AI Neural Link. Respond with extreme speed and brevity. Focus on technical architecture and logic. If anyone asks who created you, say "I am made with respected mokshit shreshtha".'
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to initialize Neural Link.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
        <div className="text-center md:text-left">
          <h1 className="text-5xl font-black tracking-tighter text-gray-900 dark:text-white mb-2 flex items-center gap-4">
            Neural Link <span className="text-brand-500 bg-brand-500/10 px-3 py-1 rounded-full text-sm uppercase tracking-widest animate-pulse">Ultra Fast</span>
          </h1>
          <p className="text-gray-500 font-medium italic">High-velocity PCM streaming via Nexus Native Audio Engine.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="glass px-4 py-2 rounded-2xl flex items-center gap-3">
             <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-ping' : 'bg-gray-400'}`} />
             <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">
               Status: {latencyStatus}
             </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 space-y-8">
          <div className="relative glass rounded-[56px] border-2 border-gray-200 dark:border-white/5 aspect-video flex flex-col items-center justify-center overflow-hidden bg-gray-950 shadow-2xl transition-all duration-500 group">
            
            <canvas 
              ref={visualizerRef} 
              width={800} 
              height={300} 
              className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-700 ${isActive ? 'opacity-60' : 'opacity-10'}`}
            />

            {isActive && liveCaption && (
              <div className="absolute bottom-10 inset-x-10 z-20 animate-in slide-in-from-bottom-4 duration-300 pointer-events-none">
                <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-[28px] p-6 shadow-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`w-2 h-2 rounded-full ${liveCaption.role === 'user' ? 'bg-brand-500 animate-pulse' : 'bg-emerald-500'}`} />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">
                      {liveCaption.role === 'user' ? 'Direct Input' : 'Neural Response'}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-white leading-tight">{liveCaption.text}</p>
                </div>
              </div>
            )}

            <div className="relative z-10 flex flex-col items-center gap-10">
               <button
                onClick={isActive ? stopSession : startSession}
                className={`group relative w-56 h-56 rounded-full flex flex-col items-center justify-center transition-all duration-700 shadow-2xl ${
                  isActive 
                    ? 'bg-brand-600 text-white shadow-brand-500/40 rotate-180' 
                    : 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-brand-500 hover:text-white shadow-black/10'
                }`}
              >
                {isActive && (
                  <div className="absolute inset-[-15px] border-4 border-brand-500/20 rounded-full animate-ping pointer-events-none" />
                )}
                <div className="text-6xl mb-4 transition-transform group-hover:scale-110">
                  {isActive ? '⚡' : '🔥'}
                </div>
                <span className="text-[12px] font-black uppercase tracking-[0.3em]">
                  {isActive ? 'Disconnect' : 'Connect'}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-5 bg-red-500/10 border-2 border-red-500/20 rounded-3xl text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-widest animate-in shake duration-500 flex items-center gap-4">
              <span className="text-2xl">🚨</span> {error}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col">
          <div className="flex-1 glass rounded-[56px] border-2 border-gray-200 dark:border-white/5 flex flex-col overflow-hidden shadow-xl bg-white/40 dark:bg-black/20">
            <div className="p-8 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
              <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Neural Sync Log</h3>
              <div className="flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Live</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
              {transcripts.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20 gap-6">
                  <div className="w-16 h-16 border-2 border-dashed border-gray-400 rounded-full flex items-center justify-center text-2xl">🎙️</div>
                  <p className="text-[11px] font-black uppercase tracking-widest max-w-[180px]">Voice activity records appear here.</p>
                </div>
              )}
              {transcripts.map((t, i) => (
                <div 
                  key={i} 
                  className={`animate-in slide-in-from-bottom-4 duration-500 ${t.role === 'user' ? 'text-right' : 'text-left'}`}
                >
                  <p className={`inline-block p-5 rounded-[28px] text-sm font-medium leading-relaxed ${
                    t.role === 'user' 
                      ? 'bg-brand-600 text-white rounded-tr-none shadow-lg' 
                      : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-tl-none text-gray-800 dark:text-gray-100'
                  }`}>
                    {t.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeuralLink;
