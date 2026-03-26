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
      <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <p className="text-gray-500 font-medium tracking-tight">No bookings found in history.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-200/50">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-700">
          <thead className="bg-gray-50 text-[11px] uppercase text-gray-400 font-black tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-6 py-5">Date & Time</th>
              <th className="px-6 py-5">User Info</th>
              <th className="px-6 py-5">Guests</th>
              <th className="px-6 py-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {bookings.map((b) => (
              <tr key={b._id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2 font-bold text-gray-900 mb-1.5">
                    <CalendarDays className="w-4 h-4 text-blue-500" /> {b.date}
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
                    <Clock className="w-3.5 h-3.5" /> {b.startTime} - {b.endTime}
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="font-bold text-gray-900 flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-gray-400" /> {b.userDetails.name}
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-2 hover:text-blue-600 transition-colors cursor-pointer"><Mail className="w-3.5 h-3.5" /> {b.userDetails.email}</span>
                    <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {b.userDetails.phone}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  {b.guests?.length ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg font-bold text-[11px]">
                      <Mail className="w-3 h-3 text-gray-400" /> {b.guests.length} GUEST(S)
                    </span>
                  ) : (
                    <span className="text-gray-300 font-bold text-[11px] uppercase tracking-tighter">No Guests</span>
                  )}
                </td>
                <td className="px-6 py-5">
                  <span className={`inline-flex px-3 py-1.5 text-[11px] font-black rounded-lg border uppercase tracking-wider ${
                    b.status === 'booked' 
                      ? 'bg-green-50 text-green-700 border-green-200 shadow-sm shadow-green-100'
                      : b.status === 'rescheduled'
                      ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm shadow-blue-100'
                      : 'bg-red-50 text-red-700 border-red-200 shadow-sm shadow-red-100'
                  }`}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
