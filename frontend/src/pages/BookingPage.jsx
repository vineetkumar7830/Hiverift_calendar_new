import { useState, useEffect } from 'react';
import Calendar from '../components/Calendar';
import SlotGrid from '../components/SlotGrid';
import BookingForm from '../components/BookingForm';
import SuccessModal from '../components/SuccessModal';
import TimezoneSelector from '../components/TimezoneSelector';
import { apiService } from '../lib/api';
import { CalendarRange, ChevronRight, Phone } from 'lucide-react';

export default function BookingPage({ isCancelMode = false, isRescheduleMode = false }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [slots, setSlots] = useState([]);
  const [isFullDayBlocked, setIsFullDayBlocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [timeFormat, setTimeFormat] = useState('12h');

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

  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  const handleRescheduleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await apiService.rescheduleSlot({
        token,
        date: selectedDate,
        startTime: selectedTime
      });
      setConfirmedBooking(response.data.booking);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to reschedule');
    } finally {
      setIsSubmitting(false);
    }
  };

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
    <div className="min-h-screen bg-[#f4f5f7] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-7xl w-full bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden min-h-[600px] flex flex-col lg:flex-row">
        
        {/* Left Sidebar */}
        <div className="w-full lg:w-[28%] p-6 border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col justify-between shrink-0">
          <div>
            <div className="mb-8">
              {/* Stylized Logo Placeholder */}
              <div className="w-11 h-11 bg-black rounded-full flex items-center justify-center overflow-hidden">
                <div className="text-white font-bold text-lg">HT</div>
              </div>
            </div>
            
            <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-widest">Support Team</p>
            <h1 className="text-2xl font-bold text-gray-900 mb-6 leading-tight">
              Hiverift Team Consultation & Live Demo
            </h1>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-gray-600 font-bold text-sm">
                <div className="w-5 h-5 flex items-center justify-center border-2 border-gray-500 rounded-full text-[10px] font-black">15</div>
                <span>15 min</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600 font-bold text-sm">
                <Phone className="w-5 h-5 text-gray-500" />
                <span>Phone call</span>
              </div>
            </div>
            
            <p className="text-gray-600 leading-relaxed text-[13px]">
              Book a personalized demo with our experts at Hiverift Team and simplify data management with seamless Import, Export, and Delete features. Easily migrate, automate, and sync with QuickBooks. Schedule now and get started!
            </p>
          </div>
          
          <div className="mt-12 flex gap-4 text-xs font-bold text-blue-600">
            <button className="hover:underline">Cookie settings</button>
            <button className="hover:underline">Privacy Policy</button>
          </div>
        </div>

        {/* Main Content (Calendar + Slots or Form) */}
        {!selectedTime ? (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative min-w-0">
            <div className="p-4 lg:p-8 flex-1 flex flex-col items-center min-w-0">
              <h2 className="text-xl font-bold text-gray-900 mb-8 self-start">Select a Date & Time</h2>
              <div className="w-full max-w-[400px]">
                <Calendar 
                  selectedDate={selectedDate} 
                  onSelectDate={(date) => {
                    setSelectedDate(date);
                    setSelectedTime('');
                  }} 
                />
              </div>
              
              <div className="mt-auto pt-8 self-start">
                <TimezoneSelector 
                  selectedTimezone={timezone} 
                  onTimezoneChange={setTimezone}
                  timeFormat={timeFormat}
                  onFormatChange={setTimeFormat}
                />
              </div>
            </div>

            
            {selectedDate && (
              <div className="w-full lg:w-[32%] border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col bg-white shrink-0 min-w-[320px]">
                <div className="p-8 pb-4">
                  <p className="text-sm text-gray-600 font-semibold mb-4">
                    {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className="flex-1 overflow-hidden">
                  <SlotGrid 
                    slots={slots} 
                    selectedTime={selectedTime} 
                    onSelectTime={setSelectedTime}
                    isFullDayBlocked={isFullDayBlocked}
                    timeFormat={timeFormat}
                    timezone={timezone}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 p-8 overflow-y-auto">
            <button 
              onClick={() => setSelectedTime('')}
              className="mb-6 text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <ChevronRight className="w-4 h-4 rotate-180" /> Back
            </button>
            {isRescheduleMode ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6">
                  <CalendarRange className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Reschedule</h3>
                <p className="text-gray-500 mb-8 max-w-sm">
                  Moving your appointment to <strong>{new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</strong> at <strong>{selectedTime}</strong>.
                </p>
                <div className="flex gap-4 w-full max-w-md">
                  <button 
                    onClick={() => setSelectedTime('')} 
                    className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all"
                  >
                    Change Time
                  </button>
                  <button 
                    onClick={handleRescheduleSubmit}
                    disabled={isSubmitting}
                    className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Rescheduling...' : 'Confirm'}
                  </button>
                </div>
              </div>
            ) : (
              <BookingForm 
                date={selectedDate} 
                time={selectedTime} 
                onSubmit={handleBookingSubmit}
                isSubmitting={isSubmitting}
                timeFormat={timeFormat}
              />
            )}
          </div>
        )}
      </div>

      {confirmedBooking && (
        <SuccessModal 
          booking={confirmedBooking} 
          onClose={handleReset} 
        />
      )}
    </div>
  );
}
