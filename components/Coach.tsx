
import React, { useState, useEffect, useRef } from 'react';
import { UserStats } from '../types';
import { getCoachAdvice, chatWithCoach } from '../services/geminiService';

interface CoachProps {
  stats: UserStats;
  isDarkMode: boolean;
}

const Coach: React.FC<CoachProps> = ({ stats, isDarkMode }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [initialAdvice, setInitialAdvice] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAdvice = async () => {
      const advice = await getCoachAdvice({ 
        distance: stats.totalDistance, 
        points: stats.totalPoints, 
        runs: stats.totalRuns 
      });
      setInitialAdvice(advice || '');
    };
    fetchAdvice();
  }, [stats]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
    const response = await chatWithCoach(userMsg, history);
    
    setMessages(prev => [...prev, { role: 'model', text: response || '' }]);
    setIsLoading(false);
  };

  const theme = {
    card: isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-white border-slate-200 shadow-sm',
    bubbleUser: 'bg-sky-600 text-white',
    bubbleBot: isDarkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-800',
    textMain: isDarkMode ? 'text-white' : 'text-slate-900',
    textSub: isDarkMode ? 'text-slate-400' : 'text-slate-500',
    input: isDarkMode ? 'bg-slate-900/80 border-white/5' : 'bg-white border-slate-200 shadow-lg'
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* Intro Header */}
      <div className={`${theme.card} p-5 rounded-3xl mb-4 relative overflow-hidden border transition-all`}>
        <div className="flex items-center gap-4 mb-3 relative z-10">
          <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center text-2xl text-white shadow-lg shadow-sky-500/30">
            <i className="fas fa-robot"></i>
          </div>
          <div>
            <h3 className={`font-black text-lg ${theme.textMain}`}>AI Coach</h3>
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Online
            </span>
          </div>
        </div>
        <p className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} italic relative z-10`}>
          "{initialAdvice || "Analyzing your runs..."}"
        </p>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto space-y-4 px-2 pb-4 scrollbar-hide">
        {messages.length === 0 && (
          <div className={`flex flex-col items-center justify-center h-full text-center space-y-4 ${theme.textSub} opacity-50`}>
            <i className="fas fa-comments text-4xl"></i>
            <p className="text-xs font-bold uppercase tracking-widest">Chat with your Personal Coach</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {["How to improve pace?", "Best pre-run meal?"].map(q => (
                <button 
                  key={q} 
                  onClick={() => setInput(q)}
                  className={`px-4 py-2 rounded-full text-[10px] font-black uppercase transition-all ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-[2rem] text-sm font-medium shadow-sm ${
              m.role === 'user' 
                ? `${theme.bubbleUser} rounded-tr-none` 
                : `${theme.bubbleBot} rounded-tl-none`
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className={`${theme.bubbleBot} p-4 rounded-[2rem] rounded-tl-none flex gap-1.5`}>
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce delay-75"></div>
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      {/* Input Area */}
      <div className={`${theme.input} p-2 rounded-full flex gap-2 items-center mt-2 border transition-all`}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about your performance..."
          className={`bg-transparent flex-1 px-5 py-2.5 outline-none text-sm font-medium ${isDarkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'}`}
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
            input.trim() && !isLoading ? 'gradient-bg text-white shadow-lg' : 'bg-slate-300 text-slate-100 opacity-20'
          }`}
        >
          <i className="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>
  );
};

export default Coach;
