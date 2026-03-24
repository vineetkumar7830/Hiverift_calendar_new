import { useState } from 'react';
import { User, Mail, Phone, Users, AlignLeft, Send, Plus, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BookingForm({ onSubmit, date, time, isSubmitting }) {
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
    <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 lg:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 pb-6 border-b border-white/10">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400">
          Confirm Details
        </h2>
        <p className="text-gray-400 mt-1 flex items-center gap-2">
          Meeting on <span className="font-semibold text-white">{date}</span> at <span className="font-semibold text-white">{time}</span> (30 min)
        </p>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" /> Full Name *
            </label>
            <input
              required
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400" /> Email Address *
            </label>
            <input
              required
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Phone */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
              <Phone className="w-4 h-4 text-indigo-400" /> Mobile Number *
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
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Guests */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" /> Guest Emails (Max 10)
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="email"
              value={guestInput}
              onChange={(e) => setGuestInput(e.target.value)}
              onKeyDown={handleGuestKeyDown}
              disabled={guests.length >= 10}
              placeholder="guest@example.com"
              className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50 transition-all"
            />
            <button
              type="button"
              onClick={handleAddGuest}
              disabled={guests.length >= 10 || !guestInput}
              className="px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          {guests.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {guests.map((guest, idx) => (
                <div key={idx} className="bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
                  {guest}
                  <button type="button" onClick={() => handleRemoveGuest(idx)} className="hover:text-white transition">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-indigo-400" /> Description / Notes
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            maxLength={500}
            rows={3}
            placeholder="Anything we should know before the meeting?"
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
          />
          <div className="text-right text-xs text-gray-500 mt-1">
            {formData.description.length}/500
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "w-full py-3.5 rounded-xl font-semibold text-white shadow-xl flex items-center justify-center gap-2 transition-all mt-6",
            isSubmitting 
              ? "bg-indigo-600/50 cursor-not-allowed" 
              : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-500/25 hover:shadow-indigo-500/40"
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
