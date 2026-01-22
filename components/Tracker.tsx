
import React, { useState, useEffect, useRef } from 'react';
import { POINTS_PER_KM as PPK } from '../constants';
import { ActivityType } from '../types';

interface TrackerProps {
  onFinish: (distance: number, duration: number, points: number, activity: ActivityType) => void;
  onCancel: () => void;
  connectedDevice: string | null;
  isDarkMode: boolean;
}

enum TrackerState {
  PRE_RUN,
  RUNNING,
  SUMMARY
}

const ROUTES = [
  { id: 'free', name: 'Free Route', icon: 'fa-route', desc: 'No set distance' },
  { id: 'city', name: 'City Loop', icon: 'fa-city', desc: '5.2 km' },
  { id: 'mountain', name: 'Trail Quest', icon: 'fa-mountain-sun', desc: '8.5 km' },
  { id: 'coast', name: 'Coastal Path', icon: 'fa-water', desc: '3.0 km' },
];

const Tracker: React.FC<TrackerProps> = ({ onFinish, onCancel, connectedDevice, isDarkMode }) => {
  const [state, setState] = useState<TrackerState>(TrackerState.PRE_RUN);
  const [activityType, setActivityType] = useState<ActivityType>(ActivityType.RUNNING);
  const [selectedRoute, setSelectedRoute] = useState(ROUTES[0]);
  const [distance, setDistance] = useState(0); 
  const [time, setTime] = useState(0); 
  const [error, setError] = useState<string | null>(null);
  const [currentPace, setCurrentPace] = useState<string>('--:--');
  const [avgPace, setAvgPace] = useState<string>('--:--');
  const [showActivityPicker, setShowActivityPicker] = useState(false);
  const [showRoutePicker, setShowRoutePicker] = useState(false);
  
  const summaryData = useRef({ distance: 0, duration: 0, points: 0, avgPace: '--:--', activity: ActivityType.RUNNING });

  const timerRef = useRef<number | null>(null);
  const lastPosRef = useRef<GeolocationPosition | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const velocityRef = useRef<number>(0);

  useEffect(() => {
    return () => stopTracking();
  }, []);

  const calculatePace = (seconds: number, km: number) => {
    if (km <= 0.001) return '--:--';
    const paceInSeconds = seconds / km;
    const mins = Math.floor(paceInSeconds / 60);
    const secs = Math.floor(paceInSeconds % 60);
    if (mins > 99) return '--:--';
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    setState(TrackerState.RUNNING);
    setError(null);
    setDistance(0);
    setTime(0);
    
    timerRef.current = window.setInterval(() => {
      setTime(prev => prev + 1);
    }, 1000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        if (lastPosRef.current) {
          const d = calculateDistance(
            lastPosRef.current.coords.latitude,
            lastPosRef.current.coords.longitude,
            position.coords.latitude,
            position.coords.longitude
          );
          if (d > 0.002 && d < 0.03) { 
            setDistance(prev => prev + d);
          }
        }
        const speed = position.coords.speed || 0;
        if (speed > 0.3) {
          const paceSec = 1000 / speed;
          setCurrentPace(calculatePace(paceSec, 1));
        } else {
          setCurrentPace('--:--');
        }
        lastPosRef.current = position;
      },
      (err) => setError("GPS signal lost"),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 }
    );
  };

  useEffect(() => {
    if (state === TrackerState.RUNNING) {
      setAvgPace(calculatePace(time, distance));
    }
  }, [time, distance, state]);

  const stopTracking = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    timerRef.current = null;
    watchIdRef.current = null;
    lastPosRef.current = null;
  };

  const handleFinishRun = () => {
    stopTracking();
    summaryData.current = {
      distance,
      duration: time,
      points: Math.round(distance * (activityType === ActivityType.CYCLING ? PPK * 0.6 : PPK)),
      avgPace: calculatePace(time, distance),
      activity: activityType
    };
    setState(TrackerState.SUMMARY);
  };

  const handleSaveActivity = () => {
    const { distance, duration, points, activity } = summaryData.current;
    onFinish(distance, duration, points, activity);
    setState(TrackerState.PRE_RUN);
  };

  const handleDiscardActivity = () => {
    if (confirm("Discard this activity? All progress and points will be lost.")) {
      setState(TrackerState.PRE_RUN);
      onCancel();
    }
  };

  const simulateRun = () => {
    if (state === TrackerState.RUNNING) return;
    setState(TrackerState.RUNNING);
    setDistance(0);
    setTime(0);
    let baseVel = 3.5;
    if (activityType === ActivityType.WALKING) baseVel = 1.4;
    if (activityType === ActivityType.CYCLING) baseVel = 8.5;
    if (activityType === ActivityType.WORKOUT) baseVel = 0.5;
    velocityRef.current = baseVel;
    timerRef.current = window.setInterval(() => {
      setTime(prev => prev + 1);
      const jitter = (Math.random() - 0.5) * 0.4;
      const currentVel = velocityRef.current + jitter;
      const dKm = currentVel / 1000;
      setDistance(d => d + dKm);
      setCurrentPace(calculatePace(1000 / currentVel, 1));
    }, 1000);
  };

  const formatTimeLong = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const themeClasses = {
    bg: isDarkMode ? 'bg-slate-950' : 'bg-white',
    text: isDarkMode ? 'text-white' : 'text-slate-900',
    subText: isDarkMode ? 'text-slate-500' : 'text-slate-400',
    border: isDarkMode ? 'border-slate-800' : 'border-slate-100',
    headerBg: isDarkMode ? 'bg-slate-900' : 'bg-sky-400',
    altBg: isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50/30',
    cardBg: isDarkMode ? 'bg-slate-900/90' : 'bg-white/95',
    buttonAlt: isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-50 text-slate-400',
  };

  if (state === TrackerState.PRE_RUN) {
    return (
      <div className={`fixed inset-0 ${themeClasses.bg} z-[60] flex flex-col max-w-md mx-auto overflow-hidden animate-in fade-in duration-300`}>
        <div className={`${themeClasses.headerBg} p-4 pt-10 flex items-center justify-between text-white font-bold transition-colors`}>
            <button onClick={onCancel} className="w-8 h-8 flex items-center justify-center bg-white/20 rounded-full hover:bg-white/30 transition-colors">
                <i className="fas fa-times"></i>
            </button>
            <div className="flex-1 text-center">
                <span className="flex items-center justify-center gap-2">
                    <i className="fas fa-shoe-prints"></i> Runova
                </span>
            </div>
            <div className="w-8 h-8"></div>
        </div>

        <div className={`flex ${themeClasses.headerBg} text-white font-bold text-sm transition-colors`}>
            <div className="flex-1 text-center py-3 border-b-4 border-white">Quickstart</div>
            <div className="flex-1 text-center py-3 opacity-60">Guided Workouts</div>
        </div>

        <div className="flex-1 relative bg-slate-200">
            <div className={`absolute inset-0 opacity-40 ${isDarkMode ? 'mix-blend-luminosity' : 'mix-blend-multiply'}`} 
                 style={{backgroundImage: 'url("https://www.google.com/maps/vt/pb=!1m4!1m3!1i15!2i5241!3i12661!2m3!1e0!2sm!3i634123!3m8!2sen!3sus!5e1105!12m4!1e68!2m2!1sset!2sRoadmap!4e0!5m1!5f2!23i1301875")'}}>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                    <div className="w-12 h-12 bg-sky-500/20 rounded-full animate-ping absolute -inset-0"></div>
                    <div className="w-8 h-8 bg-sky-500 rounded-full border-4 border-white flex items-center justify-center text-white relative shadow-lg">
                        <i className="fas fa-location-arrow text-[10px]"></i>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-4 left-4 right-4 space-y-3">
                <div 
                  className={`${themeClasses.cardBg} backdrop-blur rounded-[1.5rem] p-1 shadow-xl flex items-center justify-between border ${themeClasses.border} transition-all`}
                >
                    <div 
                      onClick={() => setShowActivityPicker(true)}
                      className="flex-1 flex items-center gap-3 p-3 cursor-pointer hover:bg-sky-500/5 transition-colors rounded-l-xl"
                    >
                        <div className={`w-10 h-10 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'} rounded-lg flex items-center justify-center text-sky-500`}>
                            <i className={`fas ${
                              activityType === ActivityType.RUNNING ? 'fa-person-running' :
                              activityType === ActivityType.WALKING ? 'fa-person-walking' :
                              activityType === ActivityType.CYCLING ? 'fa-bicycle' : 'fa-dumbbell'
                            }`}></i>
                        </div>
                        <div>
                            <p className={`text-[9px] ${themeClasses.subText} font-black uppercase tracking-tighter`}>Activity</p>
                            <p className={`text-sm font-black ${themeClasses.text}`}>{activityType}</p>
                        </div>
                    </div>

                    <div className={`w-px h-8 ${themeClasses.border}`}></div>

                    <div 
                      onClick={() => setShowRoutePicker(true)}
                      className="flex-1 flex items-center gap-3 p-3 cursor-pointer hover:bg-orange-500/5 transition-colors rounded-r-xl"
                    >
                        <div className={`w-10 h-10 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'} rounded-lg flex items-center justify-center text-orange-500`}>
                            <i className={`fas ${selectedRoute.icon}`}></i>
                        </div>
                        <div>
                            <p className={`text-[9px] ${themeClasses.subText} font-black uppercase tracking-tighter`}>Route</p>
                            <p className={`text-sm font-black ${themeClasses.text}`}>{selectedRoute.name}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className={`p-6 ${themeClasses.bg} border-t ${themeClasses.border} flex gap-4 transition-colors`}>
            <button onClick={startTracking} className="flex-1 py-5 bg-[#ff9500] hover:bg-[#e68600] text-white font-black text-2xl rounded-full shadow-xl shadow-orange-500/20 active:scale-95 transition-all uppercase tracking-tight">
                START
            </button>
            <button onClick={simulateRun} className={`w-16 h-16 ${themeClasses.buttonAlt} rounded-full flex items-center justify-center border ${themeClasses.border} transition-colors`}>
                <i className="fas fa-bolt text-xl"></i>
            </button>
        </div>

        {/* Picker Modals */}
        {showActivityPicker && (
          <div className="absolute inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-end animate-in fade-in duration-200">
            <div className={`w-full ${themeClasses.bg} rounded-t-[2.5rem] p-8 space-y-4 animate-in slide-in-from-bottom duration-300 border-t ${themeClasses.border}`}>
              <div className="flex justify-between items-center mb-4">
                <h4 className={`text-xl font-black ${themeClasses.text}`}>Select Activity</h4>
                <button onClick={() => setShowActivityPicker(false)} className={themeClasses.subText}>
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[ActivityType.RUNNING, ActivityType.WALKING, ActivityType.CYCLING, ActivityType.WORKOUT].map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setActivityType(type);
                      setShowActivityPicker(false);
                    }}
                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                      activityType === type ? 'border-sky-500 bg-sky-500/10' : `${themeClasses.border} hover:opacity-80`
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      activityType === type ? 'bg-sky-500 text-white' : `${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'} ${themeClasses.subText}`
                    }`}>
                      <i className={`fas ${
                        type === ActivityType.RUNNING ? 'fa-person-running' :
                        type === ActivityType.WALKING ? 'fa-person-walking' :
                        type === ActivityType.CYCLING ? 'fa-bicycle' : 'fa-dumbbell'
                      }`}></i>
                    </div>
                    <span className={`font-bold ${themeClasses.text}`}>{type}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {showRoutePicker && (
          <div className="absolute inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-end animate-in fade-in duration-200">
            <div className={`w-full ${themeClasses.bg} rounded-t-[2.5rem] p-8 space-y-4 animate-in slide-in-from-bottom duration-300 border-t ${themeClasses.border}`}>
              <div className="flex justify-between items-center mb-4">
                <h4 className={`text-xl font-black ${themeClasses.text}`}>Select Route</h4>
                <button onClick={() => setShowRoutePicker(false)} className={themeClasses.subText}>
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {ROUTES.map((route) => (
                  <button
                    key={route.id}
                    onClick={() => {
                      setSelectedRoute(route);
                      setShowRoutePicker(false);
                    }}
                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                      selectedRoute.id === route.id ? 'border-orange-500 bg-orange-500/10' : `${themeClasses.border} hover:opacity-80`
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                      selectedRoute.id === route.id ? 'bg-orange-500 text-white' : `${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'} ${themeClasses.subText}`
                    }`}>
                      <i className={`fas ${route.icon}`}></i>
                    </div>
                    <div className="text-left">
                      <p className={`font-black ${themeClasses.text}`}>{route.name}</p>
                      <p className={`text-[10px] uppercase font-bold ${themeClasses.subText}`}>{route.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (state === TrackerState.RUNNING) {
    return (
      <div className={`fixed inset-0 ${themeClasses.bg} z-[60] flex flex-col max-w-md mx-auto ${themeClasses.text} font-bold animate-in slide-in-from-bottom duration-300 transition-colors`}>
        <div className={`flex-1 flex flex-col items-center justify-center border-b ${themeClasses.border} py-8 ${themeClasses.altBg}`}>
          <h2 className={`text-[5.5rem] leading-none font-black tracking-tighter ${themeClasses.text} mb-1 transition-colors`}>{formatTimeLong(time)}</h2>
          <p className={`${themeClasses.subText} uppercase text-xs font-black tracking-widest`}>Duration</p>
        </div>
        <div className={`flex-[1.5] flex flex-col items-center justify-center border-b ${themeClasses.border} py-12`}>
          <div className="flex flex-col items-center gap-1 mb-2">
            <div className="flex items-center gap-2">
              <i className={`fas ${
                activityType === ActivityType.RUNNING ? 'fa-person-running text-sky-500' :
                activityType === ActivityType.WALKING ? 'fa-person-walking text-emerald-500' :
                activityType === ActivityType.CYCLING ? 'fa-bicycle text-blue-500' : 'fa-dumbbell text-orange-500'
              }`}></i>
              <span className={`text-[10px] font-black uppercase tracking-widest ${themeClasses.subText}`}>{activityType}</span>
            </div>
            {selectedRoute.id !== 'free' && (
              <span className="text-[10px] font-black text-orange-500/80 uppercase tracking-widest px-2 py-0.5 rounded-full bg-orange-500/10">
                {selectedRoute.name}
              </span>
            )}
          </div>
          <h3 className={`text-[9rem] leading-none font-black ${themeClasses.text} tracking-tighter transition-colors`}>{distance.toFixed(2)}</h3>
          <p className={`${themeClasses.subText} uppercase text-sm font-black tracking-widest`}>Kilometers</p>
        </div>
        <div className={`flex-1 grid grid-cols-2 divide-x ${themeClasses.border}`}>
          <div className="flex flex-col items-center justify-center py-8">
              <h4 className={`text-5xl font-black ${themeClasses.text}`}>{currentPace}</h4>
              <p className={`${themeClasses.subText} uppercase text-[10px] font-black tracking-widest mt-1`}>Current Pace</p>
          </div>
          <div className="flex flex-col items-center justify-center py-8">
              <h4 className={`text-5xl font-black ${themeClasses.text}`}>{avgPace}</h4>
              <p className={`${themeClasses.subText} uppercase text-[10px] font-black tracking-widest mt-1`}>Avg Pace</p>
          </div>
        </div>
        <div className={`p-8 pb-12 flex flex-col items-center justify-center gap-6 ${themeClasses.altBg}`}>
          {connectedDevice && (
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-tighter">
              <i className="fas fa-heartbeat animate-pulse"></i>
              Tracking via {connectedDevice}
            </div>
          )}
          <button onClick={handleFinishRun} className="w-24 h-24 bg-[#ff9500] text-white rounded-full flex items-center justify-center text-4xl shadow-2xl shadow-orange-500/40 active:scale-90 transition-all border-[6px] border-white">
            <i className="fas fa-pause"></i>
          </button>
        </div>
      </div>
    );
  }

  if (state === TrackerState.SUMMARY) {
    return (
      <div className={`fixed inset-0 ${isDarkMode ? 'bg-slate-950' : 'bg-[#f8fafc]'} z-[70] flex flex-col max-w-md mx-auto animate-in fade-in zoom-in duration-300 transition-colors`}>
        <div className="bg-sky-500 p-6 pt-12 flex items-center justify-between text-white">
          <button onClick={handleDiscardActivity} className="text-white/80 hover:text-white transition-colors">Discard</button>
          <h2 className="text-xl font-black tracking-tight">Session Summary</h2>
          <div className="w-12"></div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className={`${themeClasses.bg} rounded-[2.5rem] p-8 shadow-sm border ${themeClasses.border} flex flex-col items-center text-center transition-colors`}>
             <div className="w-16 h-16 bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 rounded-full flex items-center justify-center mb-4 text-2xl">
                <i className={`fas ${summaryData.current.activity === ActivityType.RUNNING ? 'fa-medal' : summaryData.current.activity === ActivityType.CYCLING ? 'fa-award' : 'fa-check'}`}></i>
             </div>
             <p className={`${themeClasses.subText} text-xs font-black uppercase tracking-widest mb-1`}>{summaryData.current.activity} Distance</p>
             <h3 className={`text-7xl font-black ${themeClasses.text} tracking-tighter mb-4 transition-colors`}>{summaryData.current.distance.toFixed(2)} km</h3>
             <div className="px-4 py-2 bg-emerald-500 text-white rounded-full text-xs font-black uppercase tracking-tight">+{summaryData.current.points} Points Earned</div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className={`${themeClasses.bg} p-6 rounded-3xl shadow-sm border ${themeClasses.border} transition-colors`}>
              <p className={`${themeClasses.subText} text-[10px] font-black uppercase tracking-widest mb-1`}>Duration</p>
              <p className={`text-2xl font-black ${themeClasses.text}`}>{formatTimeLong(summaryData.current.duration)}</p>
            </div>
            <div className={`${themeClasses.bg} p-6 rounded-3xl shadow-sm border ${themeClasses.border} transition-colors`}>
              <p className={`${themeClasses.subText} text-[10px] font-black uppercase tracking-widest mb-1`}>Avg Pace</p>
              <p className={`text-2xl font-black ${themeClasses.text}`}>{summaryData.current.avgPace}</p>
            </div>
          </div>
        </div>
        <div className={`p-6 ${themeClasses.bg} border-t ${themeClasses.border} flex flex-col gap-3 transition-colors`}>
          <button onClick={handleSaveActivity} className="w-full py-5 bg-sky-500 hover:bg-sky-600 text-white font-black text-xl rounded-full shadow-xl shadow-sky-500/20 active:scale-95 transition-all uppercase tracking-tight">Save to Profile</button>
          <button 
            onClick={handleDiscardActivity} 
            className={`w-full py-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} font-bold text-sm uppercase tracking-widest hover:text-red-500 transition-colors`}
          >
            Discard Activity
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default Tracker;
