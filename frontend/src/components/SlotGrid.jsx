import { Clock, Ban } from 'lucide-react';
import { cn } from '../lib/utils';

export default function SlotGrid({ slots, selectedTime, onSelectTime, isFullDayBlocked }) {
  if (isFullDayBlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 glass rounded-2xl">
        <Ban className="w-12 h-12 text-red-400 mb-4 opacity-80" />
        <h3 className="text-lg font-medium text-gray-200">Date Blocked</h3>
        <p className="text-sm text-gray-400 mt-2">The administrator has blocked bookings for this entire day.</p>
      </div>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 glass rounded-2xl h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-4"></div>
        <p className="text-sm text-gray-400">Loading availability...</p>
      </div>
    );
  }

  const allUnavailable = slots.every(s => !s.available);

  if (allUnavailable) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 glass rounded-2xl">
        <Clock className="w-12 h-12 text-gray-500 mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-gray-200">No Slots Available</h3>
        <p className="text-sm text-gray-400 mt-2">All time slots for this date are booked or have already passed.</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-indigo-400" />
        Available Times (IST)
      </h3>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto pr-2 custom-scrollbar">
        {slots.map((slot) => {
          const isSelected = selectedTime === slot.startTime;
          
          return (
            <button
              key={slot.startTime}
              disabled={!slot.available}
              onClick={() => onSelectTime(slot.startTime)}
              className={cn(
                "py-3 px-2 rounded-xl text-sm font-medium transition-all flex flex-col items-center justify-center gap-1 border",
                slot.available
                  ? isSelected
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-400 ring-offset-2 ring-offset-navy"
                    : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10 hover:border-indigo-400/50 cursor-pointer"
                  : "bg-black/20 text-gray-600 border-transparent cursor-not-allowed",
              )}
            >
              <span>{slot.startTime}</span>
              {/* <span className="text-[10px] opacity-70">to {slot.endTime}</span> */}
            </button>
          );
        })}
      </div>
    </div>
  );
}
