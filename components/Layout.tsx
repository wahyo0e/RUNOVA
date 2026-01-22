
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ activeTab, setActiveTab, isDarkMode, onToggleDarkMode, children }) => {
  const navItems = [
    { id: AppTab.DASHBOARD, icon: 'fa-home', label: 'Home' },
    { id: AppTab.TRACKER, icon: 'fa-person-running', label: 'Run' },
    { id: AppTab.REWARDS, icon: 'fa-gift', label: 'Store' },
    { id: AppTab.DEVICES, icon: 'fa-watch-apple', label: 'Devices' },
    { id: AppTab.COACH, icon: 'fa-robot', label: 'Coach' },
  ];

  const themeClasses = {
    bg: isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900',
    glass: isDarkMode ? 'bg-slate-900/70 border-white/10' : 'bg-white/80 border-slate-200',
    nav: isDarkMode ? 'bg-slate-900/80' : 'bg-white/90 shadow-xl',
    icon: isDarkMode ? 'text-slate-500' : 'text-slate-400'
  };

  return (
    <div className={`min-h-screen flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden ${themeClasses.bg} transition-colors duration-300`}>
      {/* Header */}
      <header className={`p-6 flex justify-between items-center backdrop-blur-xl sticky top-0 z-50 rounded-b-3xl border-b ${themeClasses.glass}`}>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center">
            <i className="fas fa-bolt text-white text-xl"></i>
          </div>
          <h1 className="text-2xl font-black tracking-tighter gradient-text">RUNOVA</h1>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onToggleDarkMode}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isDarkMode ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600'}`}
          >
            <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
          </button>
          <button className={`w-10 h-10 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>
            <i className="fas fa-bell"></i>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-24 p-4">
        {children}
      </main>

      {/* Navigation */}
      <nav className={`fixed bottom-6 left-1/2 -translate-x-1/2 w-[94%] max-w-sm backdrop-blur-xl rounded-full px-2 py-2 flex justify-around items-center z-50 border ${themeClasses.glass} ${themeClasses.nav}`}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center p-2 rounded-2xl transition-all duration-300 ${
              activeTab === item.id 
                ? 'text-sky-500 scale-110 font-black' 
                : `${themeClasses.icon} hover:text-sky-400`
            }`}
          >
            <i className={`fas ${item.icon} text-lg mb-1`}></i>
            <span className="text-[8px] font-bold uppercase tracking-wider">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
