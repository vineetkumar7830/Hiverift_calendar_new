import { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, Loader2 } from 'lucide-react';
import { apiService } from '../lib/api';

export default function AdminSlotManager() {
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isToggling, setIsToggling] = useState({});

  const allSlots = Array.from({ length: 18 }, (_, i) => {
    const totalMin = 10 * 60 + i * 30;
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  });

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
    <div className="glass rounded-2xl p-6 lg:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-white/10 gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Manage Daily Slots</h2>
          <p className="text-sm text-gray-400 mt-1">Block specific times from public view</p>
        </div>
        
        <input 
          type="date" 
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-black/30 border border-white/20 rounded-xl px-4 py-2 text-white outline-none focus:border-indigo-500 w-full md:w-auto"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-indigo-400 animate-spin" /></div>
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
                className={`py-3 px-2 rounded-xl text-sm font-medium transition-all flex flex-col items-center justify-center gap-2 border ${
                  isBlocked
                    ? "bg-red-500/10 border-red-500/30 text-red-200 hover:bg-red-500/20"
                    : "bg-green-500/10 border-green-500/30 text-green-200 hover:bg-green-500/20"
                } ${toggling ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-center gap-1.5">
                  {toggling ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {!toggling && isBlocked ? <ShieldAlert className="w-4 h-4 text-red-400" /> : null}
                  {!toggling && !isBlocked ? <ShieldCheck className="w-4 h-4 justify-self-center text-green-400" /> : null}
                  <span>{time}</span>
                </div>
                <span className="text-[10px] uppercase tracking-wider font-bold opacity-70">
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
