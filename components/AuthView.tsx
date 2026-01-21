
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const AuthView: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp, signInWithGoogle } = useAuth();

  const handleAuthError = (err: any) => {
    console.error("Auth Error:", err);
    let message = err.message || 'Authentication failed';
    
    if (err.code === 'auth/popup-closed-by-user') {
      message = 'Sign-in window was closed. Please try again.';
    } else if (err.code === 'auth/cancelled-popup-request') {
      message = 'Sign-in was cancelled. Only one popup can be open at a time.';
    } else if (err.code === 'auth/popup-blocked') {
      message = 'Popup blocked! Please allow popups for this site.';
    } else if (err.code === 'auth/api-key-not-valid' || err.message?.includes('api-key-not-valid')) {
      message = 'The API Key provided in the environment is not valid for Firebase.';
    } else if (err.code === 'auth/unauthorized-domain') {
      message = 'This domain is not authorized for Firebase Auth.';
    } else if (err.code === 'auth/invalid-credential') {
      message = 'Invalid credentials or expired session.';
    }

    setError(message);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-950 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[140px] animate-pulse-subtle" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-500 rounded-full blur-[140px] animate-pulse-subtle" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative glass w-full max-w-md rounded-[40px] p-8 md:p-12 shadow-2xl animate-in fade-in zoom-in-95 duration-700 border border-white/20">
        <div className="text-center mb-10">
          <div className="mb-6 flex justify-center transform -rotate-2 hover:rotate-0 transition-transform duration-500">
            <img 
              src="logo.png" 
              alt="Nexus Tech Logo" 
              className="w-32 h-32 object-contain drop-shadow-xl" 
            />
          </div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tighter">
            NexusTech
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
            Intelligence. Architecture. Scale.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-600 dark:text-red-400 text-xs font-bold animate-in slide-in-from-top-4 shadow-lg shadow-red-500/5">
            <div className="flex items-start gap-3">
              <span className="text-lg">⚠️</span>
              <span className="leading-tight">{error}</span>
            </div>
          </div>
        )}

        <div className="space-y-8">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="group w-full flex items-center justify-center gap-4 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-blue-400/50 dark:hover:border-blue-400/50 py-4 rounded-2xl font-bold transition-all text-gray-700 dark:text-gray-200 shadow-sm active:scale-[0.97] disabled:opacity-50"
          >
            <div className="bg-white p-1 rounded-lg">
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              </svg>
            </div>
            <span>Continue with Google</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.2em]">
              <span className="bg-gray-50 dark:bg-[#0b0f1a] px-4 text-gray-400 dark:text-gray-500">Neural Link</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 ml-1">Identity UID</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-gray-900 dark:text-white placeholder-gray-400"
                placeholder="architect@nexus.tech"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 ml-1">Security Token</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-gray-900 dark:text-white placeholder-gray-400"
                placeholder="••••••••••••"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white py-4.5 rounded-2xl font-black transition-all shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-3 mt-4 active:scale-[0.98]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span>{isLogin ? 'Execute Authentication' : 'Initialize Identity'}</span>
              )}
            </button>
          </form>
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-xs font-bold text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 transition-colors uppercase tracking-widest"
          >
            {isLogin ? "Generate New UID" : "Existing Identity Found"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
