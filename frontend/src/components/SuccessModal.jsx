import { CheckCircle2, CalendarDays, Clock, Home } from 'lucide-react';

export default function SuccessModal({ booking, onClose }) {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="glass w-full max-w-md rounded-3xl p-8 text-center animate-in zoom-in-95 duration-500 shadow-2xl shadow-indigo-500/10">
        
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-400" />
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h2>
        <p className="text-gray-300 mb-8">
          Your meeting has been scheduled. A confirmation email has been sent with a reschedule link.
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8 text-left space-y-4">
          <div className="flex items-center gap-3 text-gray-200">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <CalendarDays className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Date</p>
              <p className="font-medium">{booking.date}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 text-gray-200">
            <div className="p-2 bg-violet-500/20 rounded-lg">
              <Clock className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Time</p>
              <p className="font-medium">{booking.startTime} – {booking.endTime}</p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-4 rounded-xl font-semibold text-white bg-white/10 hover:bg-white/20 transition-all flex items-center justify-center gap-2"
        >
          <Home className="w-5 h-5" /> Return to Home
        </button>

      </div>
    </div>
  );
}
