import { CalendarDays, Clock, User, Mail, Phone } from 'lucide-react';

export default function AdminHistory({ bookings, isLoading }) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <div className="text-center py-20 bg-black/20 rounded-2xl border border-white/5">
        <p className="text-gray-400">No bookings found in history.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/20">
      <table className="w-full text-left text-sm text-gray-300">
        <thead className="bg-white/5 text-xs uppercase text-gray-400">
          <tr>
            <th className="px-6 py-4 rounded-tl-2xl">Date & Time</th>
            <th className="px-6 py-4">User Info</th>
            <th className="px-6 py-4 flex items-center gap-2"><Mail className="w-4 h-4" /> Guests</th>
            <th className="px-6 py-4">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {bookings.map((b) => (
            <tr key={b._id} className="hover:bg-white/5 transition-colors">
              <td className="px-6 py-5">
                <div className="flex items-center gap-2 font-medium text-white mb-1">
                  <CalendarDays className="w-4 h-4 text-indigo-400" /> {b.date}
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <Clock className="w-3.5 h-3.5" /> {b.startTime} - {b.endTime}
                </div>
              </td>
              <td className="px-6 py-5">
                <div className="font-medium text-white flex items-center gap-2 mb-1">
                  <User className="w-4 h-4" /> {b.userDetails.name}
                </div>
                <div className="flex gap-3 text-xs text-gray-400 mt-2">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {b.userDetails.email}</span>
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {b.userDetails.phone}</span>
                </div>
              </td>
              <td className="px-6 py-5 text-xs text-gray-400">
                {b.guests?.length ? b.guests.length + ' guest(s)' : 'None'}
              </td>
              <td className="px-6 py-5">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                  b.status === 'booked' 
                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                    : b.status === 'rescheduled'
                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {b.status.toUpperCase()}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
