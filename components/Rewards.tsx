
import React, { useState } from 'react';
import { AVAILABLE_REWARDS } from '../constants';
import { Reward } from '../types';

interface RewardsProps {
  currentPoints: number;
  onRedeem: (reward: Reward) => void;
  isDarkMode: boolean;
}

const Rewards: React.FC<RewardsProps> = ({ currentPoints, onRedeem, isDarkMode }) => {
  const [filter, setFilter] = useState<'all' | 'credit' | 'data'>('all');

  const filteredRewards = filter === 'all' 
    ? AVAILABLE_REWARDS 
    : AVAILABLE_REWARDS.filter(r => r.type === filter);

  const theme = {
    card: isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-white border-slate-200 shadow-sm',
    textMain: isDarkMode ? 'text-white' : 'text-slate-900',
    textSub: isDarkMode ? 'text-slate-500' : 'text-slate-400',
    balanceCard: isDarkMode ? 'bg-slate-900/80 border-sky-500/20' : 'bg-sky-50 border-sky-100'
  };

  return (
    <div className="space-y-6">
      <div className={`flex items-center justify-between p-5 rounded-[2rem] border transition-colors ${theme.balanceCard}`}>
        <div>
          <p className={`text-[10px] ${theme.textSub} font-black uppercase tracking-widest`}>Available Balance</p>
          <p className="text-2xl font-black text-sky-500">{currentPoints} Points</p>
        </div>
        <div className="flex gap-1">
          {['all', 'credit', 'data'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all ${
                filter === f 
                  ? 'bg-sky-500 text-white shadow-lg' 
                  : `${isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-white text-slate-500 border border-slate-100'}`
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredRewards.map((reward) => {
          const canAfford = currentPoints >= reward.cost;
          return (
            <div key={reward.id} className={`${theme.card} p-5 rounded-[2rem] relative overflow-hidden group border transition-all`}>
              <div className="flex gap-4 items-center relative z-10">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm"
                  style={{ backgroundColor: `${reward.color}20`, color: reward.color }}
                >
                  <i className={`fas ${reward.icon}`}></i>
                </div>
                <div className="flex-1">
                  <h4 className={`font-black text-lg ${theme.textMain}`}>{reward.name}</h4>
                  <p className={`text-[10px] font-bold uppercase tracking-tight ${theme.textSub}`}>Indonesian Provider</p>
                </div>
              </div>
              
              <div className="mt-5 pt-4 border-t border-slate-500/10 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1">
                  <span className={`text-xl font-black ${canAfford ? theme.textMain : theme.textSub}`}>{reward.cost}</span>
                  <span className={`text-[10px] font-black ${theme.textSub} uppercase`}>Points</span>
                </div>
                <button
                  onClick={() => canAfford && onRedeem(reward)}
                  disabled={!canAfford}
                  className={`px-6 py-2 rounded-full font-black text-xs uppercase transition-all ${
                    canAfford 
                      ? 'gradient-bg text-white shadow-lg shadow-sky-500/20 active:scale-95' 
                      : `${isDarkMode ? 'bg-slate-800 text-slate-600' : 'bg-slate-100 text-slate-400'} cursor-not-allowed`
                  }`}
                >
                  {canAfford ? 'Redeem' : 'Locked'}
                </button>
              </div>

              <div className={`absolute top-2 right-4 text-[8px] font-black uppercase tracking-widest opacity-30 ${theme.textMain}`}>
                Store
              </div>

              <div 
                className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-2xl opacity-10"
                style={{ backgroundColor: reward.color }}
              ></div>
            </div>
          );
        })}
      </div>

      <div className={`${isDarkMode ? 'bg-slate-900/40' : 'bg-slate-100'} p-4 rounded-2xl flex items-start gap-3 transition-colors`}>
        <i className="fas fa-circle-info text-sky-500 mt-1"></i>
        <p className={`text-[10px] ${theme.textSub} leading-relaxed font-bold`}>
          * Pulsa dan paket data akan terkirim secara otomatis ke nomor yang terdaftar di akun Runova Anda.
        </p>
      </div>
    </div>
  );
};

export default Rewards;
