
import React, { useState } from 'react';

interface DevicesProps {
  connectedDevice: string | null;
  onConnect: (name: string) => void;
  isDarkMode: boolean;
}

const Devices: React.FC<DevicesProps> = ({ connectedDevice, onConnect, isDarkMode }) => {
  const [isScanning, setIsScanning] = useState(false);

  const availableDevices = [
    { name: 'Apple Watch Ultra 2', brand: 'Apple', icon: 'fa-watch-apple' },
    { name: 'Galaxy Watch 6', brand: 'Samsung', icon: 'fa-clock' },
    { name: 'Garmin Fenix 7', brand: 'Garmin', icon: 'fa-stopwatch-20' },
    { name: 'Fitbit Charge 6', brand: 'Fitbit', icon: 'fa-heartbeat' },
  ];

  const theme = {
    card: isDarkMode ? 'bg-slate-900/50 border-white/5' : 'bg-white border-slate-200 shadow-sm',
    textMain: isDarkMode ? 'text-white' : 'text-slate-900',
    textSub: isDarkMode ? 'text-slate-500' : 'text-slate-400',
    buttonAlt: isDarkMode ? 'bg-slate-800' : 'bg-slate-100',
  };

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div className={`${theme.card} p-8 rounded-[2.5rem] relative overflow-hidden border transition-all`}>
        <div className="relative z-10 flex flex-col items-center text-center space-y-5">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-2xl transition-all duration-500 ${
            connectedDevice ? 'bg-emerald-500 text-white' : `${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'} ${theme.textSub}`
          }`}>
            <i className={`fas ${connectedDevice ? 'fa-check-circle' : 'fa-bluetooth'}`}></i>
          </div>
          <div>
            <h3 className={`text-xl font-black ${theme.textMain}`}>Smartwatch Sync</h3>
            <p className={`text-xs ${theme.textSub} mt-2 max-w-[200px]`}>
              {connectedDevice 
                ? `Currently synced with ${connectedDevice}` 
                : "Connect your device to unlock heart rate and advanced metrics."
              }
            </p>
          </div>
          {!connectedDevice && (
            <button 
              onClick={handleScan}
              disabled={isScanning}
              className="px-10 py-3.5 gradient-bg text-white rounded-full font-black text-xs uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-sky-500/20"
            >
              {isScanning ? <i className="fas fa-spinner fa-spin mr-2"></i> : null}
              {isScanning ? 'Searching...' : 'Scan for Devices'}
            </button>
          )}
        </div>
        <div className={`absolute top-0 right-0 p-8 ${isDarkMode ? 'opacity-5' : 'opacity-[0.03]'}`}>
          <i className="fas fa-satellite-dish text-[10rem]"></i>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className={`text-[10px] font-black ${theme.textSub} uppercase tracking-widest px-3`}>Nearby Devices</h4>
        {availableDevices.map((device) => (
          <div 
            key={device.name}
            className={`${theme.card} p-4 rounded-[1.5rem] flex items-center justify-between group transition-all border ${
              connectedDevice === device.name ? 'border-emerald-500/40 ring-1 ring-emerald-500/20' : ''
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-colors ${
                connectedDevice === device.name 
                  ? 'bg-emerald-500 text-white' 
                  : `${theme.buttonAlt} ${theme.textSub} group-hover:text-sky-500`
              }`}>
                <i className={`fas ${device.icon}`}></i>
              </div>
              <div>
                <p className={`font-black text-sm ${theme.textMain}`}>{device.name}</p>
                <p className={`text-[9px] ${theme.textSub} font-black uppercase tracking-wider`}>{device.brand}</p>
              </div>
            </div>
            {connectedDevice === device.name ? (
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-500 rounded-full text-[9px] font-black uppercase tracking-tighter">Active</span>
            ) : (
              <button 
                onClick={() => onConnect(device.name)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isDarkMode ? 'bg-slate-800 text-slate-500 hover:text-white' : 'bg-slate-100 text-slate-400 hover:bg-sky-500 hover:text-white'}`}
              >
                <i className="fas fa-plus"></i>
              </button>
            )}
          </div>
        ))}
      </div>

      <div className={`${isDarkMode ? 'bg-slate-900/40' : 'bg-slate-100'} p-4 rounded-2xl flex items-center gap-3 opacity-80 transition-colors`}>
        <i className="fas fa-shield-halved text-sky-500"></i>
        <p className={`text-[10px] ${theme.textSub} font-bold leading-tight`}>Data privasi Anda terlindungi dengan enkripsi end-to-end Runova.</p>
      </div>
    </div>
  );
};

export default Devices;
