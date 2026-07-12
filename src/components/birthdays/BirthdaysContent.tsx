import React, { useState } from 'react';
import { Cake, Plus, Search, Filter, MoreVertical, Edit2, Trash2, XCircle } from 'lucide-react';
import { Birthday, Group } from '../../types';
import { getInitials, getDaysUntil, getAgeTurning, formatMonthDay } from '../../utils';
import { EmptyState } from '../shared/EmptyState';

interface BirthdaysContentProps {
  birthdays: Birthday[];
  groups: Group[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string | null) => void;
  onAddBirthday: () => void;
  onEditBirthday: (birthday: Birthday) => void;
  onDeleteBirthday: (birthdayId: string) => void;
}

export const BirthdaysContent: React.FC<BirthdaysContentProps> = ({
  birthdays,
  groups,
  selectedGroupId,
  onSelectGroup,
  onAddBirthday,
  onEditBirthday,
  onDeleteBirthday
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Group mapping for fast lookup
  const groupMap = new Map<string, Group>(groups.map(g => [g.id, g]));

  // Filtering birthdays based on group and search query
  const filteredBirthdays = birthdays.filter((b) => {
    const matchesGroup = selectedGroupId ? b.group_id === selectedGroupId : true;
    const matchesSearch = b.person_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (b.group_id && groupMap.get(b.group_id)?.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesGroup && matchesSearch;
  });

  // Sorting by upcoming (days until next birthday)
  const sortedBirthdays = [...filteredBirthdays].sort((a, b) => {
    const daysA = getDaysUntil(a.birth_month, a.birth_day);
    const daysB = getDaysUntil(b.birth_month, b.birth_day);
    return daysA - daysB;
  });

  const handleToggleMenu = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  // Close menus on click away
  React.useEffect(() => {
    const closeMenus = () => setActiveMenuId(null);
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  return (
    <div className="space-y-6">
      {/* 1. Header with details and button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-100 tracking-tight">Birthdays</h1>
          <p className="font-sans text-sm text-slate-400 mt-1">
            {birthdays.length} connections synced from Google Calendar
          </p>
        </div>
        <button
          onClick={onAddBirthday}
          className="brand-gradient text-[#0F172A] font-sans font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 hover:opacity-90 active:scale-98 transition-all shadow-md shadow-primary/10 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Birthday
        </button>
      </div>

      {/* 2. Sticky search box and filter chips */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search names or groups..."
            className="w-full bg-slate-900/60 text-slate-100 font-sans text-sm rounded-full py-3.5 pl-12 pr-4 border border-slate-700/60 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder:text-slate-500"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => onSelectGroup(null)}
            className={`px-5 py-2 rounded-full font-sans font-bold text-xs whitespace-nowrap transition-all border ${
              selectedGroupId === null
                ? 'bg-primary/15 text-primary border-primary/30'
                : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:border-slate-600 hover:bg-slate-800/40'
            }`}
          >
            All Contacts
          </button>
          {groups.map((group) => (
            <button
              key={group.id}
              onClick={() => onSelectGroup(group.id)}
              className={`px-5 py-2 rounded-full font-sans font-bold text-xs whitespace-nowrap transition-all border flex items-center gap-2 ${
                selectedGroupId === group.id
                  ? 'bg-primary/15 text-primary border-primary/30'
                  : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:border-slate-600 hover:bg-slate-800/40'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: group.color }} />
              {group.name}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Birthday Grid / List */}
      <div>
        {sortedBirthdays.length === 0 ? (
          searchQuery ? (
            <EmptyState
              type="search"
              title="No matching birthdays found"
              description="Try typing a different name or group, or clear the filter."
              actionText="Clear Filter & Search"
              onAction={() => {
                setSearchQuery('');
                onSelectGroup(null);
              }}
            />
          ) : (
            <EmptyState
              type="birthdays"
              title="No birthdays in this group"
              description="Keep your list active! Add a friend or family member to this group."
              actionText="Add Birthday"
              onAction={onAddBirthday}
            />
          )
        ) : (
          <div className="space-y-2 pb-16">
            {sortedBirthdays.map((b) => {
              const days = getDaysUntil(b.birth_month, b.birth_day);
              const turning = getAgeTurning(b.birth_year, b.birth_month, b.birth_day);
              const group = b.group_id ? groupMap.get(b.group_id) : null;
              const initials = getInitials(b.person_name);
              const isMenuActive = activeMenuId === b.id;

              return (
                <div
                  key={b.id}
                  onClick={() => onEditBirthday(b)}
                  className="group relative flex items-center justify-between p-4 rounded-xl border border-slate-850 bg-slate-900/40 hover:bg-slate-800/20 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Avatar with group color borders */}
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center font-display font-extrabold text-base border shrink-0 transition-all"
                      style={{
                        backgroundColor: `${group ? group.color : '#475569'}15`,
                        color: group ? group.color : '#cbd5e1',
                        borderColor: `${group ? group.color : '#475569'}30`
                      }}
                    >
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-display font-bold text-sm text-slate-100 truncate">{b.person_name}</span>
                        {group && (
                          <span
                            className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: `${group.color}15`,
                              color: group.color
                            }}
                          >
                            {group.name}
                          </span>
                        )}
                      </div>
                      <span className="font-sans text-xs text-slate-400">
                        {formatMonthDay(b.birth_month, b.birth_day)} • {turning !== null ? `Turning ${turning}` : 'Year Unknown'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-sans font-bold text-xs px-2.5 py-1 rounded-full border ${
                        days === 0
                          ? 'bg-primary/15 text-primary border-primary/30'
                          : 'bg-slate-800/60 text-slate-300 border-slate-700/60'
                      }`}
                    >
                      {days === 0 ? 'Today!' : `${days} days`}
                    </span>

                    {/* Actions Menu button */}
                    <div className="relative">
                      <button
                        onClick={(e) => handleToggleMenu(e, b.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>

                      {/* Dropdown Menu Popup */}
                      {isMenuActive && (
                        <div className="absolute right-0 mt-1 w-36 rounded-xl border border-slate-700/60 bg-[#0F172A] p-1.5 shadow-xl z-20">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditBirthday(b);
                              setActiveMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-left font-sans text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800/80 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-secondary" />
                            Edit details
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Are you sure you want to delete ${b.person_name}'s birthday? This will permanently remove the recurring event from your Google Calendar.`)) {
                                onDeleteBirthday(b.id);
                              }
                              setActiveMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-left font-sans text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete connection
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
