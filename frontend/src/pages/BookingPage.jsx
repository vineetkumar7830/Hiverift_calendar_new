import { useState, useEffect } from 'react';
import Calendar from '../components/Calendar';
import SlotGrid from '../components/SlotGrid';
import BookingForm from '../components/BookingForm';
import SuccessModal from '../components/SuccessModal';
import { apiService } from '../lib/api';
import { CalendarRange, ChevronRight } from 'lucide-react';

export default function BookingPage({ isCancelMode = false }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [slots, setSlots] = useState([]);
  const [isFullDayBlocked, setIsFullDayBlocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (selectedDate) {
      setSlots([]);
      setIsFullDayBlocked(false);
      apiService.getAvailableSlots(selectedDate)
        .then(res => {
          setSlots(res.data.slots);
          setIsFullDayBlocked(res.data.isFullDayBlocked);
        })
        .catch(err => console.error("Failed to fetch slots", err));
    }
  }, [selectedDate]);

  const handleBookingSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await apiService.bookSlot(formData);
      setConfirmedBooking(response.data.booking);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to book slot');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setSelectedDate('');
    setSelectedTime('');
    setSlots([]);
  };

  if (isCancelMode) {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    const handleCancel = async () => {
      try {
        await apiService.cancelSlot(token);
        alert('Booking cancelled successfully');
        window.location.href = '/';
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to cancel');
      }
    };

    return (
      <div className="min-h-screen py-12 px-4 flex flex-col items-center justify-center">
        <div className="glass max-w-md w-full p-8 rounded-3xl text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Cancel Booking</h2>
          <p className="text-gray-300 mb-8">Are you sure you want to cancel this booking?</p>
          <div className="flex gap-4">
            <button onClick={() => window.location.href = '/'} className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition">
              Keep Meeting
            </button>
            <button onClick={handleCancel} className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 rounded-xl transition">
              Yes, Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decoration elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-indigo-500/20 to-violet-500/20 rounded-2xl mb-4 shadow-xl border border-white/5">
            <CalendarRange className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
            Schedule a <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Meeting</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Pick a date and time that works best for you. Meetings are held for 30 minutes.
          </p>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 transition-all relative">
          
          {/* Default State: Calendar + Optional Slots */}
          {!selectedTime && (
            <div className={`col-span-1 lg:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 transition-all ${selectedDate ? 'lg:grid-cols-2' : ''}`}>
              <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                <Calendar 
                  selectedDate={selectedDate} 
                  onSelectDate={(date) => {
                    setSelectedDate(date);
                    setSelectedTime('');
                  }} 
                />
              </div>

              {selectedDate && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 relative">
                  <SlotGrid 
                    slots={slots} 
                    selectedTime={selectedTime} 
                    onSelectTime={setSelectedTime}
                    isFullDayBlocked={isFullDayBlocked}
                  />
                </div>
              )}
            </div>
          )}

          {/* Booking Form State */}
          {selectedTime && (
            <div className="col-span-1 lg:col-span-12 flex flex-col md:flex-row gap-6 items-start">
              
              {/* Summary Sidebar */}
              <div className="w-full md:w-1/3 lg:w-1/4 glass rounded-2xl p-6 relative shrink-0">
                <button 
                  onClick={() => setSelectedTime('')}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 mb-6 flex items-center gap-1 transition"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" /> Back to times
                </button>
                
                <h3 className="font-semibold text-white mb-4">Meeting Summary</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex border-l-2 border-indigo-500 pl-3 flex-col">
                    <span className="text-gray-400">Date</span>
                    <span className="text-gray-100 font-medium">{selectedDate}</span>
                  </div>
                  <div className="flex border-l-2 border-violet-500 pl-3 flex-col">
                    <span className="text-gray-400">Time (IST)</span>
                    <span className="text-gray-100 font-medium">{selectedTime} - 30 min</span>
                  </div>
                </div>
              </div>

              {/* Central Form */}
              <div className="w-full relative flex-1">
                <BookingForm 
                  date={selectedDate} 
                  time={selectedTime} 
                  onSubmit={handleBookingSubmit}
                  isSubmitting={isSubmitting}
                />
              </div>
            </div>
          )}

        </div>
      </div>

      <SuccessModal 
        booking={confirmedBooking} 
        onClose={handleReset} 
      />
    </div>
  );
}
