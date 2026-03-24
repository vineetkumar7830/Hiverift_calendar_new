import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Calendar({ selectedDate, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-10 w-10"></div>);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i);
    const dateStr = date.toLocaleDateString('en-CA'); // YYYY-MM-DD local format
    const isPast = date < today;
    const isSunday = date.getDay() === 0;
    const isDisabled = isPast || isSunday;
    const isSelected = selectedDate === dateStr;

    days.push(
      <button
        key={i}
        disabled={isDisabled}
        onClick={() => !isDisabled && onSelectDate(dateStr)}
        className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium transition-all",
          isDisabled 
            ? "text-gray-500 cursor-not-allowed opacity-50" 
            : "hover:bg-indigo-500/20 text-gray-200 cursor-pointer",
          isSelected && !isDisabled ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-600" : ""
        )}
      >
        {i}
      </button>
    );
  }

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="glass rounded-2xl p-6 w-full max-w-sm mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-white/10 transition">
          <ChevronLeft className="w-5 h-5 text-gray-300" />
        </button>
        <h2 className="text-lg font-semibold text-white">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h2>
        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-white/10 transition">
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
          <div key={day} className="text-xs font-medium text-gray-400">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>
    </div>
  );
}
