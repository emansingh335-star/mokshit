
import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { suggestNextTask } from '../services/geminiService';

const TaskTracker: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('nexus_tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', text: 'Initialize neural network architecture', completed: true, createdAt: Date.now() },
      { id: '2', text: 'Optimizing D3 data visualization layer', completed: false, createdAt: Date.now() + 1 },
      { id: '3', text: 'Refactor Gemini API grounding handlers', completed: false, createdAt: Date.now() + 2 }
    ];
  });
  const [input, setInput] = useState('');
  const [suggesting, setSuggesting] = useState(false);

  useEffect(() => {
    localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (text: string) => {
    if (!text.trim()) return;
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      text: text,
      completed: false,
      createdAt: Date.now()
    };
    setTasks([newTask, ...tasks]);
    setInput('');
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addTask(input);
  };

  const handleAISuggestion = async () => {
    setSuggesting(true);
    try {
      const suggestion = await suggestNextTask(tasks);
      addTask(`AI Suggestion: ${suggestion}`);
    } catch (e) {
      console.error(e);
    } finally {
      setSuggesting(false);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, isRemoving: true } : t));
    setTimeout(() => {
      setTasks(prev => prev.filter(t => t.id !== id));
    }, 300);
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      <div className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-gray-900 dark:text-white mb-2">Nexus Operations</h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Manage your high-priority development vectors.</p>
        </div>
        <button
          onClick={handleAISuggestion}
          disabled={suggesting}
          className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 group shadow-sm active:scale-95"
        >
          <span className={suggesting ? 'animate-spin' : 'group-hover:animate-pulse'}>🧠</span>
          {suggesting ? 'Consulting AI...' : 'AI Suggestion'}
        </button>
      </div>

      <form onSubmit={handleManualAdd} className="mb-10 relative group">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Initiate next development node..."
          className="w-full bg-white dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 rounded-2xl px-6 py-4 pr-32 focus:outline-none focus:border-indigo-500 transition-all text-gray-900 dark:text-white shadow-xl shadow-black/5"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-200 dark:disabled:bg-gray-800 text-white px-6 rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2"
        >
          <span>Initialize</span>
          <span className="text-lg">+</span>
        </button>
      </form>

      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`group glass rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 transform border-l-4 ${
              task.isRemoving ? 'translate-x-12 opacity-0 pointer-events-none' : 'translate-x-0 opacity-100'
            } ${
              task.completed 
                ? 'border-emerald-500/30 bg-gray-50/50 dark:bg-white/5' 
                : 'border-indigo-600 bg-white dark:bg-white/[0.08] shadow-lg shadow-black/5'
            } hover:shadow-xl hover:shadow-black/10`}
          >
            <button
              onClick={() => toggleTask(task.id)}
              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                task.completed 
                  ? 'bg-emerald-500 border-emerald-500 text-white scale-110' 
                  : 'border-gray-200 dark:border-white/20 hover:border-indigo-500'
              }`}
            >
              {task.completed && (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            <span className={`flex-1 font-medium transition-all duration-500 relative ${
              task.completed ? 'text-gray-400 dark:text-gray-500 italic' : 'text-gray-800 dark:text-gray-200'
            }`}>
              {task.text}
              <span className={`absolute left-0 top-1/2 h-[2px] bg-gray-400 dark:bg-gray-600 transition-all duration-500 ${
                task.completed ? 'w-full' : 'w-0'
              }`} />
            </span>

            <button
              onClick={() => deleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
              aria-label="Delete task"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="text-center py-20 bg-gray-50/50 dark:bg-white/5 rounded-[40px] border-2 border-dashed border-gray-200 dark:border-white/10">
            <div className="text-4xl mb-4 opacity-30">✨</div>
            <p className="text-gray-500 font-medium">Operations clear. Generate new mission vectors.</p>
          </div>
        )}
      </div>

      <div className="mt-8 pt-8 border-t border-gray-100 dark:border-white/5 flex justify-between items-center text-[10px] font-black text-gray-400 dark:text-gray-600 uppercase tracking-widest">
        <span>Optimization Index: {Math.round((tasks.filter(t => t.completed).length / (tasks.length || 1)) * 100)}%</span>
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Nexus AI Active
        </span>
      </div>
    </div>
  );
};

export default TaskTracker;
