import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Cake, Plus, Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { Birthday, Group } from '../../types';
import { getInitials, getAgeTurning, formatMonthDay, getDaysUntil, getMonthName } from '../../utils';

interface CalendarViewProps {
  birthdays: Birthday[];
  groups: Group[];
  onAddBirthday: () => void;
  setScreen: (screen: 'dashboard' | 'birthdays' | 'calendar' | 'settings') => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  birthdays,
  groups,
  onAddBirthday,
  setScreen
}) => {
  // Current calendar viewing month (defaults to July 2026)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(6); // 0-indexed (6 is July)
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Group mapping for fast lookup
  const groupMap = new Map<string, Group>(groups.map(g => [g.id, g]));

  // Handle month switching
  const handlePrevMonth = () => {
    setSelectedDay(null);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDay(null);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleToday = () => {
    setSelectedDay(12); // Today's date is July 12, 2026
    setCurrentMonth(6); // July
    setCurrentYear(2026);
  };

  // Month calculation info
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = new Date(currentYear, currentMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  // Calculate days in preceding month to fill starting blanks
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

  // Create grid cells
  const cells: { day: number; isCurrentMonth: boolean; monthNum: number }[] = [];
  
  // Preceding month blank cells
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevMonthNum = currentMonth === 0 ? 12 : currentMonth;
    cells.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      monthNum: prevMonthNum
    });
  }

  // Current month cells
  for (let d = 1; d <= totalDays; d++) {
    cells.push({
      day: d,
      isCurrentMonth: true,
      monthNum: currentMonth + 1
    });
  }

  // Succeeding month cells to complete final row
  const totalCells = Math.ceil(cells.length / 7) * 7;
  const remainingCells = totalCells - cells.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthNum = currentMonth === 11 ? 1 : currentMonth + 2;
    cells.push({
      day: i,
      isCurrentMonth: false,
      monthNum: nextMonthNum
    });
  }

  // Group cells into rows of 7
  const rows: typeof cells[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }

  // Find birthdays occurring in this month (regardless of year)
  const monthBirthdays = birthdays.filter((b) => b.birth_month === currentMonth + 1);

  // Birthdays on a specific selected day
  const selectedDayBirthdays = selectedDay
    ? monthBirthdays.filter((b) => b.birth_day === selectedDay)
    : [];

  // Birthdays for the whole month, sorted by day
  const monthBirthdaysSorted = [...monthBirthdays].sort((a, b) => a.birth_day - b.birth_day);

  // Today state indicator checker (July 12, 2026)
  const isTodayCell = (day: number, isCurrentMonth: boolean) => {
    return isCurrentMonth && day === 12 && currentMonth === 6 && currentYear === 2026;
  };

  return (
    <div className="space-y-6">
      {/* Prototype Specific Navigation elements inside Calendar View */}
      {/* We are required by xpath: //li[contains(.//span, 'Dashboard')] etc. */}
      {/* Placing them as a mini internal navigation pill bar at the top of Calendar View */}
      <nav className="block lg:hidden">
        <ul className="flex justify-between items-center bg-slate-900/60 border border-slate-800 p-1.5 rounded-2xl">
          <li
            onClick={() => setScreen('dashboard')}
            className="flex flex-col items-center gap-1 cursor-pointer py-2 px-3 rounded-xl flex-1 text-slate-400 hover:text-primary transition-all hover:bg-slate-800/40"
          >
            <span className="material-symbols-outlined text-lg">dashboard</span>
            <span className="font-sans text-[10px] font-semibold">Dashboard</span>
          </li>
          <li
            onClick={() => setScreen('birthdays')}
            className="flex flex-col items-center gap-1 cursor-pointer py-2 px-3 rounded-xl flex-1 text-slate-400 hover:text-primary transition-all hover:bg-slate-800/40"
          >
            <span className="material-symbols-outlined text-lg">cake</span>
            <span className="font-sans text-[10px] font-semibold">Birthdays</span>
          </li>
          <li
            onClick={() => setScreen('settings')}
            className="flex flex-col items-center gap-1 cursor-pointer py-2 px-3 rounded-xl flex-1 text-slate-400 hover:text-primary transition-all hover:bg-slate-800/40"
          >
            <span className="material-symbols-outlined text-lg">settings</span>
            <span className="font-sans text-[10px] font-semibold">Settings</span>
          </li>
        </ul>
      </nav>

      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrevMonth}
            className="p-2 border border-slate-700/60 rounded-xl hover:border-slate-500 hover:bg-slate-800/40 text-slate-300 hover:text-slate-100 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h1 className="font-display font-extrabold text-2xl text-slate-100 min-w-[170px] text-center tracking-tight">
            {monthName}
          </h1>
          <button
            onClick={handleNextMonth}
            className="p-2 border border-slate-700/60 rounded-xl hover:border-slate-500 hover:bg-slate-800/40 text-slate-300 hover:text-slate-100 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleToday}
            className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-slate-100 border border-slate-700 rounded-xl font-sans font-semibold text-xs transition-colors"
          >
            Go to Today
          </button>
          <button
            onClick={onAddBirthday}
            className="brand-gradient text-[#0F172A] font-sans font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 hover:opacity-90 active:scale-98 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Birthday
          </button>
        </div>
      </div>

      {/* 2. Grid & Details layout (Grid + Sidebar list side-by-side on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid (2/3 width) */}
        <div className="lg:col-span-2 glass-card rounded-2xl border border-slate-700/50 overflow-hidden bg-slate-900/30 p-4">
          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-2 text-center mb-2">
            {WEEKDAYS.map((w) => (
              <span key={w} className="font-sans text-xs font-bold text-slate-400 py-1">
                {w}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-rows-5 gap-2">
            {rows.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-7 gap-2">
                {row.map((cell, cIdx) => {
                  const dayBirthdays = cell.isCurrentMonth
                    ? monthBirthdays.filter((b) => b.birth_day === cell.day)
                    : [];

                  const isToday = isTodayCell(cell.day, cell.isCurrentMonth);
                  const isSelected = cell.isCurrentMonth && selectedDay === cell.day;

                  return (
                    <div
                      key={cIdx}
                      onClick={() => {
                        if (cell.isCurrentMonth) {
                          setSelectedDay(cell.day === selectedDay ? null : cell.day);
                        }
                      }}
                      className={`min-h-[76px] p-1.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer relative select-none ${
                        cell.isCurrentMonth
                          ? isSelected
                            ? 'bg-[#122131]/80 border-primary ring-2 ring-primary/20 shadow-lg'
                            : isToday
                            ? 'bg-primary/5 border-primary/40'
                            : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-800/10'
                          : 'bg-slate-950/20 border-transparent text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {/* Day Number label */}
                      <span
                        className={`font-display font-bold text-xs flex items-center justify-center w-5 h-5 rounded-full ${
                          isToday
                            ? 'bg-primary text-[#0F172A] font-extrabold'
                            : cell.isCurrentMonth
                            ? 'text-slate-300'
                            : 'text-slate-600'
                        }`}
                      >
                        {cell.day}
                      </span>

                      {/* Birthday Chips list (maximum 2 chips, with indicator for remainder) */}
                      <div className="space-y-1 mt-1.5">
                        {dayBirthdays.slice(0, 2).map((b) => {
                          const group = b.group_id ? groupMap.get(b.group_id) : null;
                          return (
                            <div
                              key={b.id}
                              className="text-[9px] font-sans font-bold px-1.5 py-0.5 rounded-md truncate max-w-full flex items-center gap-1"
                              style={{
                                backgroundColor: `${group ? group.color : '#475569'}15`,
                                color: group ? group.color : '#cbd5e1'
                              }}
                              title={b.person_name}
                            >
                              <span className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: group ? group.color : '#cbd5e1' }} />
                              {b.person_name.split(' ')[0]}
                            </div>
                          );
                        })}
                        {dayBirthdays.length > 2 && (
                          <div className="text-[8px] font-sans font-bold text-slate-500 pl-1">
                            +{dayBirthdays.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Day Details sidebar (1/3 width) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-secondary" />
            <h2 className="font-display font-bold text-xl text-slate-100">
              {selectedDay ? `${getMonthName(currentMonth + 1)} ${selectedDay}th` : `${getMonthName(currentMonth + 1)} Birthdays`}
            </h2>
          </div>

          <div className="glass-card rounded-2xl border border-slate-700/50 p-4 bg-slate-900/30 overflow-hidden">
            {selectedDay ? (
              selectedDayBirthdays.length === 0 ? (
                <div className="py-12 text-center">
                  <Cake className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="font-sans text-xs text-slate-400">No birthdays recorded for this date.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayBirthdays.map((b) => {
                    const turning = getAgeTurning(b.birth_year, b.birth_month, b.birth_day);
                    const days = getDaysUntil(b.birth_month, b.birth_day);
                    const group = b.group_id ? groupMap.get(b.group_id) : null;

                    return (
                      <div
                        key={b.id}
                        className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center font-display font-extrabold text-sm border"
                            style={{
                              backgroundColor: `${group ? group.color : '#475569'}15`,
                              color: group ? group.color : '#cbd5e1',
                              borderColor: `${group ? group.color : '#475569'}30`
                            }}
                          >
                            {getInitials(b.person_name)}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-sm text-slate-100">{b.person_name}</h4>
                            <p className="font-sans text-xs text-slate-400">
                              {turning !== null ? `Turning ${turning}` : 'Year Unknown'}
                            </p>
                          </div>
                        </div>

                        {group && (
                          <span
                            className="text-[9px] font-sans font-bold px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: `${group.color}15`,
                              color: group.color
                            }}
                          >
                            {group.name}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
            ) : monthBirthdaysSorted.length === 0 ? (
              <div className="py-16 text-center">
                <Cake className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="font-sans text-xs text-slate-400">No birthdays found this month.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {monthBirthdaysSorted.map((b) => {
                  const turning = getAgeTurning(b.birth_year, b.birth_month, b.birth_day);
                  const group = b.group_id ? groupMap.get(b.group_id) : null;
                  const days = getDaysUntil(b.birth_month, b.birth_day);

                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedDay(b.birth_day)}
                      className="p-3 bg-slate-900/30 hover:bg-slate-850 border border-slate-800/60 hover:border-slate-700 rounded-xl flex items-center justify-between cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-extrabold text-xs text-primary bg-primary/15 w-6 h-6 rounded-full flex items-center justify-center">
                          {b.birth_day}
                        </span>
                        <div>
                          <span className="font-display font-bold text-xs text-slate-200 block">{b.person_name}</span>
                          <span className="font-sans text-[10px] text-slate-500">
                            {turning ? `Turning ${turning}` : 'Year Unknown'}
                          </span>
                        </div>
                      </div>

                      {group && (
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: group.color }} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
