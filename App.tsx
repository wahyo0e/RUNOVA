
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Tracker from './components/Tracker';
import Rewards from './components/Rewards';
import Coach from './components/Coach';
import Devices from './components/Devices';
import { UserStats, AppTab, RunSession, Reward, ActivityType } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('runova_theme');
    return saved ? JSON.parse(saved) : true;
  });

  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('runova_stats');
    if (saved) return JSON.parse(saved);
    return {
      totalPoints: 0,
      totalDistance: 0,
      totalRuns: 0,
      history: [],
      connectedDevice: null
    };
  });

  useEffect(() => {
    localStorage.setItem('runova_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('runova_theme', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const handleRunFinish = (distance: number, duration: number, points: number, activity: ActivityType) => {
    const newRun: RunSession = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      distance,
      duration,
      pointsEarned: points,
      activityType: activity
    };

    setStats(prev => ({
      ...prev,
      totalPoints: prev.totalPoints + points,
      totalDistance: prev.totalDistance + distance,
      totalRuns: prev.totalRuns + 1,
      history: [newRun, ...prev.history]
    }));
    
    setActiveTab(AppTab.DASHBOARD);
  };

  const handleConnectDevice = (name: string) => {
    setStats(prev => ({ ...prev, connectedDevice: name }));
    alert(`${name} successfully connected!`);
  };

  const handleRedeem = (reward: Reward) => {
    if (stats.totalPoints < reward.cost) return;

    if (confirm(`Redeem ${reward.name} for ${reward.cost} points?`)) {
      setStats(prev => ({
        ...prev,
        totalPoints: prev.totalPoints - reward.cost
      }));
      alert(`Successfully redeemed ${reward.name}! Your ${reward.type === 'credit' ? 'pulsa' : 'data'} has been sent to your device.`);
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      isDarkMode={isDarkMode} 
      onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
    >
      {activeTab === AppTab.DASHBOARD && (
        <Dashboard stats={stats} onNavigate={setActiveTab} isDarkMode={isDarkMode} />
      )}
      {activeTab === AppTab.TRACKER && (
        <Tracker 
          onFinish={handleRunFinish} 
          onCancel={() => setActiveTab(AppTab.DASHBOARD)} 
          connectedDevice={stats.connectedDevice || null}
          isDarkMode={isDarkMode}
        />
      )}
      {activeTab === AppTab.REWARDS && (
        <Rewards currentPoints={stats.totalPoints} onRedeem={handleRedeem} isDarkMode={isDarkMode} />
      )}
      {activeTab === AppTab.DEVICES && (
        <Devices 
          connectedDevice={stats.connectedDevice || null}
          onConnect={handleConnectDevice}
          isDarkMode={isDarkMode}
        />
      )}
      {activeTab === AppTab.COACH && (
        <Coach stats={stats} isDarkMode={isDarkMode} />
      )}
    </Layout>
  );
};

export default App;
