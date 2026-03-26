import { useState, useEffect } from 'react';
import { CheckCircle2, CalendarDays, Clock, Home, Phone, ArrowLeft } from 'lucide-react';

export default function SuccessModal({ booking, onClose }) {
  useEffect(() => {
    if (booking) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [booking, onClose]);

  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-2xl p-8 text-center animate-in zoom-in-95 duration-500 shadow-2xl">
        
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
        <div className="flex flex-col items-center gap-1 mb-8">
            <p className="text-gray-600 text-sm">You are scheduled with <span className="font-bold text-gray-900">Hiverift Team</span></p>
            <p className="text-gray-500 text-xs">A confirmation email has been sent to you.</p>
        </div>

        <div className="bg-gray-50 border border-gray-100 rounded-xl p-6 mb-8 text-left space-y-4">
          <div className="flex items-center gap-4 text-gray-700">
            <div className="w-5 h-5 flex items-center justify-center border-2 border-gray-400 rounded-full text-[10px] font-black">15</div>
            <span className="font-bold text-sm">15 min</span>
          </div>
          <div className="flex items-center gap-4 text-gray-700 font-bold text-sm">
            <Phone className="w-5 h-5 text-gray-500" />
            <span>Phone call</span>
          </div>
          <div className="flex items-center gap-4 text-gray-700">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</p>
              <p className="font-bold">{booking.date}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-gray-700">
            <Clock className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Time (IST)</p>
              <p className="font-bold">{booking.startTime} – {booking.endTime}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
           <button
             onClick={onClose}
             className="w-full py-3.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
           >
             <Home className="w-5 h-5" /> Schedule New Meeting
           </button>
           
           <button
             onClick={() => window.location.href = 'https://www.hiverift.com'}
             className="w-full py-3.5 rounded-lg font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
           >
             <ArrowLeft className="w-5 h-5" /> Back to Home
           </button>
        </div>

      </div>
    </div>
  );
}
