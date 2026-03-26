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

    const hasSlots = !isDisabled; // Mocked availability dot

    days.push(
      <button
        key={i}
        disabled={isDisabled}
        onClick={() => !isDisabled && onSelectDate(dateStr)}
        className={cn(
          "text-sm font-medium transition-all relative",
          "w-10 h-10 flex items-center justify-center mx-auto rounded-full",
          isDisabled 
            ? "text-gray-300 cursor-not-allowed" 
            : "hover:bg-blue-50 text-gray-700 cursor-pointer",
          isSelected && !isDisabled ? "bg-blue-600 text-white" : ""
        )}
      >
        <span>{i}</span>
        {hasSlots && !isSelected && (
          <div className={cn(
            "absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full",
            isSelected ? "bg-white" : "bg-gray-400"
          )} />
        )}
      </button>
    );
  }

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="bg-white p-4 w-full">
      <div className="flex items-center justify-between mb-6 px-2">
        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-gray-100 transition">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h2 className="text-md font-bold text-gray-800">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h2>
        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-gray-100 transition">
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center mb-4">
        {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day) => (
          <div key={day} className="text-[10px] font-bold text-gray-500">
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
