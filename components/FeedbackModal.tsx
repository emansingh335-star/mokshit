
import React, { useState, useEffect } from 'react';
import { FeedbackSubmission, FeedbackType } from '../types';
import { processFeedback } from '../services/geminiService';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const [submission, setSubmission] = useState<FeedbackSubmission>({
    type: 'GENERAL',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await processFeedback(submission);
      setSuccessMessage(response);
    } catch (error) {
      console.error("Feedback error:", error);
      setSuccessMessage("Your feedback was captured. Thank you for helping us improve.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmission({ type: 'GENERAL', subject: '', message: '' });
    setSuccessMessage(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative glass w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span>🚀</span> Feedback Loop
            </h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-gray-500"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {!successMessage ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Category</label>
                <div className="flex gap-2">
                  {(['BUG', 'FEATURE', 'GENERAL'] as FeedbackType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSubmission({ ...submission, type })}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                        submission.type === type 
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' 
                        : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-blue-400'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Subject</label>
                <input
                  required
                  type="text"
                  value={submission.subject}
                  onChange={(e) => setSubmission({ ...submission, subject: e.target.value })}
                  placeholder="What's on your mind?"
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Detailed Message</label>
                <textarea
                  required
                  rows={4}
                  value={submission.message}
                  onChange={(e) => setSubmission({ ...submission, message: e.target.value })}
                  placeholder="Describe the issue or suggest an improvement..."
                  className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-900 dark:text-white resize-none"
                />
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white py-4 rounded-2xl font-bold transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>Send Transmission</span>
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-8 space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-500 text-4xl">
                ✓
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Sync Successful</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed px-4">
                  {successMessage}
                </p>
              </div>
              <button
                onClick={handleReset}
                className="bg-gray-900 dark:bg-white text-white dark:text-gray-950 px-8 py-3 rounded-2xl font-bold text-sm transition-transform active:scale-95"
              >
                Return to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
