import { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, Loader2 } from 'lucide-react';
import { apiService } from '../lib/api';

export default function AdminSlotManager() {
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isToggling, setIsToggling] = useState({});
  const [timeFormat, setTimeFormat] = useState('12h');

  const allSlots = Array.from({ length: 32 }, (_, i) => {
    const totalMin = 10 * 60 + i * 15; // 10:00 AM start, 15 min intervals
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  });

  const formatTime = (timeStr) => {
    if (timeFormat === '24h') return timeStr;
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'pm' : 'am';
    const h12 = hour % 12 || 12;
    return `${h12}:${m}${ampm}`;
  };

  const fetchConfig = async (selectedDate) => {
    setIsLoading(true);
    try {
      const { data } = await apiService.getConfig(selectedDate);
      setConfig(data);
    } catch (error) {
      console.error('Failed to fetch config', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig(date);
  }, [date]);

  const toggleSlot = async (time) => {
    const isCurrentlyBlocked = config?.blockedSlots?.includes(time);
    const action = isCurrentlyBlocked ? 'unblock' : 'block';
    
    setIsToggling({ ...isToggling, [time]: true });
    
    try {
      const { data } = await apiService.toggleSlot({ date, time, action });
      setConfig(prev => ({
        ...prev,
        blockedSlots: data.blockedSlots
      }));
    } catch (error) {
      alert("Failed to toggle slot");
    } finally {
      setIsToggling({ ...isToggling, [time]: false });
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 lg:p-8 border border-gray-200 shadow-xl shadow-gray-200/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-100 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Manage Daily Slots</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Block specific times from public view</p>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 w-full md:w-auto">
            <button 
              onClick={() => setTimeFormat('12h')}
              className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-black transition-all ${timeFormat === '12h' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              12h
            </button>
            <button 
              onClick={() => setTimeFormat('24h')}
              className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-black transition-all ${timeFormat === '24h' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              24h
            </button>
          </div>
          
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-bold outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full md:w-auto transition-all"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {allSlots.map(time => {
            const isBlocked = config?.blockedSlots?.includes(time);
            const toggling = isToggling[time];
            
            return (
              <button
                key={time}
                onClick={() => toggleSlot(time)}
                disabled={toggling}
                className={`py-4 px-3 rounded-xl text-sm font-black transition-all flex flex-col items-center justify-center gap-2 border uppercase tracking-wider ${
                  isBlocked
                    ? "bg-red-50 border-red-200 text-red-700 hover:bg-red-100 shadow-sm shadow-red-50"
                    : "bg-green-50 border-green-200 text-green-700 hover:bg-green-100 shadow-sm shadow-green-50"
                } ${toggling ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-center gap-1.5">
                  {toggling ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {!toggling && isBlocked ? <ShieldAlert className="w-4 h-4 text-red-500" /> : null}
                  {!toggling && !isBlocked ? <ShieldCheck className="w-4 h-4 text-green-500" /> : null}
                  <span>{formatTime(time)}</span>
                </div>
                <span className="text-[9px] font-black opacity-60">
                  {isBlocked ? 'Blocked' : 'Active'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
