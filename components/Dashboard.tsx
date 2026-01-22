
import React from 'react';
import { UserStats, AppTab } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  stats: UserStats;
  onNavigate: (tab: AppTab) => void;
  isDarkMode: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, onNavigate, isDarkMode }) => {
  const chartData = stats.history.slice(-7).map(run => ({
    date: new Date(run.date).toLocaleDateString('en-US', { weekday: 'short' }),
    distance: run.distance
  }));

  const theme = {
    card: isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-white border-slate-100 shadow-sm',
    textMain: isDarkMode ? 'text-white' : 'text-slate-900',
    textSub: isDarkMode ? 'text-slate-400' : 'text-slate-500',
    chartStroke: '#38bdf8',
    tooltipBg: isDarkMode ? '#1e293b' : '#ffffff'
  };

  return (
    <div className="space-y-6">
      {/* Points Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 h-48 flex flex-col justify-between gradient-bg shadow-lg shadow-sky-500/20">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="flex justify-between items-start">
          <span className="text-sky-100 font-medium uppercase tracking-widest text-sm">Balance</span>
          <i className="fas fa-coins text-white/50 text-2xl"></i>
        </div>
        <div>
          <h2 className="text-5xl font-black text-white">{stats.totalPoints}</h2>
          <p className="text-sky-100 font-medium">Points Available</p>
        </div>
        <button 
          onClick={() => onNavigate(AppTab.REWARDS)}
          className="absolute bottom-6 right-6 px-4 py-2 bg-white text-sky-600 rounded-full text-xs font-bold uppercase tracking-tighter hover:bg-sky-50 transition-colors shadow-lg"
        >
          Redeem
        </button>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className={`${theme.card} p-4 rounded-3xl flex items-center gap-4 border transition-colors`}>
          <div className="w-10 h-10 rounded-2xl bg-orange-500/20 flex items-center justify-center text-orange-500">
            <i className="fas fa-road"></i>
          </div>
          <div>
            <p className={`text-[10px] ${theme.textSub} font-black uppercase`}>Dist.</p>
            <p className={`text-lg font-black ${theme.textMain}`}>{stats.totalDistance.toFixed(1)} km</p>
          </div>
        </div>
        <div className={`${theme.card} p-4 rounded-3xl flex items-center gap-4 border transition-colors`}>
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-500">
            <i className="fas fa-person-running"></i>
          </div>
          <div>
            <p className={`text-[10px] ${theme.textSub} font-black uppercase`}>Runs</p>
            <p className={`text-lg font-black ${theme.textMain}`}>{stats.totalRuns}</p>
          </div>
        </div>
      </div>

      {/* Activity Chart */}
      <div className={`${theme.card} p-6 rounded-3xl h-64 border transition-colors`}>
        <h3 className={`text-xs font-black ${theme.textSub} uppercase tracking-widest mb-4`}>Activity (Last 7 Runs)</h3>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="date" hide />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ backgroundColor: theme.tooltipBg, border: 'none', borderRadius: '12px', color: isDarkMode ? '#fff' : '#000', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                itemStyle={{ color: '#38bdf8' }}
              />
              <Line type="monotone" dataKey="distance" stroke={theme.chartStroke} strokeWidth={4} dot={{ r: 4, fill: theme.chartStroke }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 italic text-sm">
            Start running to see activity
          </div>
        )}
      </div>

      {/* Recent History */}
      <div className="space-y-3 pb-4">
        <h3 className={`text-xs font-black ${theme.textSub} uppercase tracking-widest px-2`}>Recent Runs</h3>
        {stats.history.length === 0 ? (
          <div className={`${theme.card} text-center py-10 ${theme.textSub} italic text-sm border rounded-3xl`}>No runs yet. Let's get moving!</div>
        ) : (
          stats.history.slice(0, 3).map(run => (
            <div key={run.id} className={`${theme.card} p-4 rounded-2xl flex items-center justify-between border transition-all hover:scale-[1.02]`}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'} flex items-center justify-center text-sky-400`}>
                  <i className="fas fa-running"></i>
                </div>
                <div>
                  <p className={`font-bold ${theme.textMain}`}>{run.distance.toFixed(2)} km</p>
                  <p className={`text-[10px] ${theme.textSub}`}>{new Date(run.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-emerald-500 font-black">+{run.pointsEarned} pts</p>
                <p className={`text-[10px] ${theme.textSub}`}>{Math.floor(run.duration / 60)} min</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;
