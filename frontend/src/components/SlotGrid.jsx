import { useState } from 'react';
import { Clock, Ban } from 'lucide-react';
import { cn } from '../lib/utils';

export default function SlotGrid({ slots, selectedTime, onSelectTime, isFullDayBlocked, timeFormat = '12h', timezone = 'Asia/Kolkata' }) {
  const [pendingTime, setPendingTime] = useState(null);

  const formatTime = (timeStr) => {
    try {
      const isoStr = `2026-03-25T${timeStr}:00+05:30`;
      const d = new Date(isoStr);
      return new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
        hour12: timeFormat === '12h',
      }).format(d).toLowerCase().replace(' ', '');
    } catch (e) {
      return timeStr;
    }
  };

  if (isFullDayBlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-white rounded-lg">
        <Ban className="w-12 h-12 text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-800">Date Blocked</h3>
        <p className="text-sm text-gray-500 mt-2">The administrator has blocked bookings for this entire day.</p>
      </div>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-sm text-gray-500">Loading availability...</p>
      </div>
    );
  }

  const allUnavailable = slots.every(s => !s.available);

  if (allUnavailable) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-white rounded-lg">
        <Clock className="w-12 h-12 text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-800">No Slots Available</h3>
        <p className="text-sm text-gray-500 mt-2">All time slots for this date are booked or have already passed.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 h-full flex flex-col min-w-[280px] lg:min-w-[300px]">
      <div className="mb-6">
        <p className="text-sm text-gray-600 font-medium">Available Times</p>
      </div>
      
      <div className="flex flex-col gap-3 overflow-y-auto pr-2 max-h-[450px] custom-scrollbar pb-8">
        {slots.map((slot) => {
          const isPending = pendingTime === slot.startTime;
          
          return (
            <div key={slot.startTime} className="flex gap-2 w-full transition-all duration-300">
              <button
                disabled={!slot.available}
                onClick={() => setPendingTime(slot.startTime)}
                className={cn(
                  "py-4 px-4 rounded-lg text-sm font-bold transition-all border flex-1",
                  slot.available
                    ? isPending
                      ? "bg-gray-600 text-white border-gray-600 shadow-md"
                      : "bg-white text-blue-600 border-blue-200 hover:border-blue-600 hover:bg-blue-50 cursor-pointer"
                    : "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed",
                )}
              >
                {formatTime(slot.startTime)}
              </button>
              
              {isPending && (
                <button
                  onClick={() => onSelectTime(slot.startTime)}
                  className="bg-blue-600 text-white px-6 rounded-lg font-bold text-sm hover:bg-blue-700 transition-all animate-in slide-in-from-left-2 duration-300"
                >
                  Next
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
