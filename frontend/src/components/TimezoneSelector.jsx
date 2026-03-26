import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Globe, ChevronDown, Check } from 'lucide-react';
import { cn } from '../lib/utils';

const TIMEZONES = [
  { group: 'ASIA', items: [
    { name: 'India Standard Time', id: 'Asia/Kolkata' },
    { name: 'Jordan Time', id: 'Asia/Amman' },
    { name: 'Baghdad, East Africa Time', id: 'Asia/Baghdad' },
    { name: 'Asia/Baku', id: 'Asia/Baku' },
    { name: 'Dubai, UAE Time', id: 'Asia/Dubai' },
    { name: 'Singapore Standard Time', id: 'Asia/Singapore' },
    { name: 'Japan Standard Time', id: 'Asia/Tokyo' },
  ]},
  { group: 'AMERICA', items: [
    { name: 'Eastern Standard Time', id: 'America/New_York' },
    { name: 'Central Standard Time', id: 'America/Chicago' },
    { name: 'Mountain Standard Time', id: 'America/Denver' },
    { name: 'Pacific Standard Time', id: 'America/Los_Angeles' },
    { name: 'America/Toronto', id: 'America/Toronto' },
    { name: 'America/Vancouver', id: 'America/Vancouver' },
  ]},
  { group: 'EUROPE', items: [
    { name: 'Greenwich Mean Time', id: 'Europe/London' },
    { name: 'Central European Time', id: 'Europe/Paris' },
    { name: 'Eastern European Time', id: 'Europe/Bucharest' },
    { name: 'Moscow Standard Time', id: 'Europe/Moscow' },
  ]},
  { group: 'AFRICA', items: [
    { name: 'West Africa Time', id: 'Africa/Lagos' },
    { name: 'Africa/Windhoek', id: 'Africa/Windhoek' },
    { name: 'South Africa Standard Time', id: 'Africa/Johannesburg' },
  ]}
];

export default function TimezoneSelector({ selectedTimezone, onTimezoneChange, timeFormat, onFormatChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTimezones = useMemo(() => {
    if (!search) return TIMEZONES;
    return TIMEZONES.map(group => ({
      ...group,
      items: group.items.filter(tz => 
        tz.name.toLowerCase().includes(search.toLowerCase()) || 
        tz.id.toLowerCase().includes(search.toLowerCase())
      )
    })).filter(group => group.items.length > 0);
  }, [search]);

  const getCurrentTime = (tzId) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: tzId,
        hour: 'numeric',
        minute: '2-digit',
        hour12: timeFormat === '12h',
      }).format(new Date());
    } catch (e) {
      return '';
    }
  };

  const selectedTzName = useMemo(() => {
    for (const group of TIMEZONES) {
      const found = group.items.find(tz => tz.id === selectedTimezone);
      if (found) return found.name;
    }
    return selectedTimezone;
  }, [selectedTimezone]);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm font-bold text-gray-900 group whitespace-nowrap"
      >
        <Globe className="w-4 h-4 text-blue-600" />
        <span className="group-hover:text-blue-600 transition-colors">
          {selectedTzName} ({getCurrentTime(selectedTimezone)}) ▾
        </span>
      </button>

      {/* Dropdown Backdrop/Card */}
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-[320px] bg-white rounded-xl shadow-2xl border border-gray-100 p-4 z-[100] animate-in slide-in-from-bottom-2 fade-in duration-200">
          
          {/* Search Box */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              autoFocus
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-50 border border-transparent focus:border-blue-500 rounded-lg pl-10 pr-4 py-2 text-sm outline-none transition-all placeholder:text-gray-400"
            />
          </div>

          {/* Time Format Toggle */}
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Time Zone</span>
            <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-full cursor-pointer" onClick={() => onFormatChange(timeFormat === '12h' ? '24h' : '12h')}>
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full transition-all", timeFormat === '12h' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500")}>am/pm</span>
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full transition-all", timeFormat === '24h' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500")}>24h</span>
            </div>
          </div>

          {/* Timezone List */}
          <div className="max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredTimezones.map((group, idx) => (
              <div key={idx} className="mb-4">
                <p className="text-[11px] font-black text-gray-900 mb-2 px-1 tracking-widest uppercase">{group.group}</p>
                <div className="space-y-1">
                  {group.items.map(tz => (
                    <button
                      key={tz.id}
                      onClick={() => {
                        onTimezoneChange(tz.id);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-2 py-2 rounded-lg text-sm transition-all group/item",
                        selectedTimezone === tz.id ? "bg-blue-50 text-blue-700" : "hover:bg-gray-50 text-gray-700"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {selectedTimezone === tz.id && <Check className="w-3 h-3" />}
                        {tz.name}
                      </span>
                      <span className="text-xs text-gray-400 group-hover/item:text-gray-600">{getCurrentTime(tz.id)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {filteredTimezones.length === 0 && (
              <p className="text-center py-4 text-sm text-gray-500">No timezones found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
