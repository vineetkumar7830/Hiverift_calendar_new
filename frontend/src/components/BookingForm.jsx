import { useState } from 'react';
import { User, Mail, Phone, Users, AlignLeft, Send, Plus, X, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BookingForm({ onSubmit, date, time, isSubmitting, timeFormat = '12h' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    description: '',
  });
  
  const [guests, setGuests] = useState([]);
  const [guestInput, setGuestInput] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddGuest = () => {
    if (guestInput && guests.length < 10 && /\S+@\S+\.\S+/.test(guestInput)) {
      setGuests([...guests, guestInput]);
      setGuestInput('');
    }
  };

  const handleRemoveGuest = (index) => {
    setGuests(guests.filter((_, i) => i !== index));
  };

  const handleGuestKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddGuest();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      date,
      startTime: time,
      guests,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">
      <div className="mb-8 pb-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Confirm Details</h2>
        
        <div className="space-y-3 text-gray-600 font-bold mb-4">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 flex items-center justify-center border-2 border-gray-500 rounded-full text-[10px] font-black">15</div>
            <span>15 min</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-gray-500" />
            <span>Phone call</span>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-gray-500" />
            <span>
              {(() => {
                const format = (t) => {
                  const [h, m] = t.split(':').map(Number);
                  if (timeFormat === '24h') return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
                  const s = h >= 12 ? 'pm' : 'am';
                  const dh = h % 12 || 12;
                  return `${dh}:${m.toString().padStart(2, '0')}${s}`;
                };

                const [h, m] = time.split(':').map(Number);
                const total = h * 60 + m + 15;
                const eh = Math.floor(total / 60);
                const em = total % 60;
                const endStr = `${eh.toString().padStart(2, '0')}:${em.toString().padStart(2, '0')}`;
                
                return `${format(time)} - ${format(endStr)}, ${new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`;
              })()}
            </span>
          </div>
          <div className="flex items-center gap-3 text-gray-500 text-sm">
             🌐 India Standard Time
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" /> Full Name *
            </label>
            <input
              required
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" /> Email Address *
            </label>
            <input
              required
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Phone */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-600" /> Mobile Number *
            </label>
            <input
              required
              name="phone"
              type="tel"
              pattern="[0-9]{10}"
              title="Please enter exactly 10 digits"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Guests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" /> Guest Emails (Max 10)
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="email"
              value={guestInput}
              onChange={(e) => setGuestInput(e.target.value)}
              onKeyDown={handleGuestKeyDown}
              disabled={guests.length >= 10}
              placeholder="guest@example.com"
              className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 transition-all"
            />
            <button
              type="button"
              onClick={handleAddGuest}
              disabled={guests.length >= 10 || !guestInput}
              className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed border border-gray-200"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          {guests.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {guests.map((guest, idx) => (
                <div key={idx} className="bg-blue-50 border border-blue-100 text-blue-700 text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
                  {guest}
                  <button type="button" onClick={() => handleRemoveGuest(idx)} className="hover:text-blue-900 transition">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-blue-600" /> Description / Notes
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            maxLength={500}
            rows={3}
            placeholder="Anything we should know before the meeting?"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
          />
          <div className="text-right text-xs text-gray-500 mt-1">
            {formData.description.length}/500
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "w-full py-3.5 rounded-lg font-bold text-white shadow-md flex items-center justify-center gap-2 transition-all mt-6",
            isSubmitting 
              ? "bg-blue-400 cursor-not-allowed" 
              : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20"
          )}
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Processing...
            </>
          ) : (
            <>
              Confirm Booking <Send className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
