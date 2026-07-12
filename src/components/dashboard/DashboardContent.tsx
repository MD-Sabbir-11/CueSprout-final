import React from 'react';
import { Cake, Calendar, Users, RefreshCw, Plus, Clock, ChevronRight } from 'lucide-react';
import { Birthday, Group, SyncState } from '../../types';
import { getInitials, getDaysUntil, getAgeTurning, formatMonthDay } from '../../utils';
import { EmptyState } from '../shared/EmptyState';

interface DashboardContentProps {
  birthdays: Birthday[];
  groups: Group[];
  syncState: SyncState;
  onSync: () => void;
  onAddBirthday: () => void;
  onEditBirthday: (birthday: Birthday) => void;
  onSelectGroup: (groupId: string | null) => void;
  setScreen: (screen: 'dashboard' | 'birthdays' | 'calendar' | 'settings') => void;
}

export const DashboardContent: React.FC<DashboardContentProps> = ({
  birthdays,
  groups,
  syncState,
  onSync,
  onAddBirthday,
  onEditBirthday,
  onSelectGroup,
  setScreen
}) => {
  // Sort birthdays by days until next
  const sortedUpcoming = [...birthdays].sort((a, b) => {
    const daysA = getDaysUntil(a.birth_month, a.birth_day);
    const daysB = getDaysUntil(b.birth_month, b.birth_day);
    return daysA - daysB;
  });

  const nextBirthday = sortedUpcoming[0];
  const nextDays = nextBirthday ? getDaysUntil(nextBirthday.birth_month, nextBirthday.birth_day) : null;
  const nextAge = nextBirthday ? getAgeTurning(nextBirthday.birth_year, nextBirthday.birth_month, nextBirthday.birth_day) : null;

  // Stats Calculations
  const totalCount = birthdays.length;
  const nextUpText = nextDays !== null ? (nextDays === 0 ? 'Today' : `${nextDays}d`) : 'N/A';
  
  // Calculate this month's count (month index is 7 for July)
  const currentMonthNum = 7; // July 2026
  const thisMonthCount = birthdays.filter(b => b.birth_month === currentMonthNum).length;
  const groupsCount = groups.length;

  // Next 6 upcoming birthdays
  const displayUpcoming = sortedUpcoming.slice(0, 6);

  // Group mappings for quick lookup
  const groupMap = new Map<string, Group>(groups.map(g => [g.id, g]));

  return (
    <div className="space-y-6">
      {/* 1. Hero Header Card with Radial Glow */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-[#122131]/60 p-6 hero-gradient">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="font-sans text-xs font-bold text-primary uppercase tracking-wider block">
              {nextDays === 0 ? "🎉 HAPPENING TODAY!" : `⏳ NEXT UP IN ${nextDays} DAYS`}
            </span>
            <h1 className="font-display font-extrabold text-3xl text-slate-100 tracking-tight">
              {nextBirthday ? (
                nextDays === 0 ? (
                  `It's ${nextBirthday.person_name}'s Birthday!`
                ) : (
                  `${nextBirthday.person_name}'s Birthday`
                )
              ) : (
                'Welcome to CueSprout'
              )}
            </h1>
            <p className="font-sans text-sm text-slate-400">
              {nextBirthday ? (
                nextAge !== null ? `Turning ${nextAge} on ${formatMonthDay(nextBirthday.birth_month, nextBirthday.birth_day)}` : `Birthday on ${formatMonthDay(nextBirthday.birth_month, nextBirthday.birth_day)}`
              ) : (
                'Never miss a moment. Add your first birthday connection to get started.'
              )}
            </p>
          </div>
          
          <div className="flex gap-3 shrink-0">
            <button
              onClick={onAddBirthday}
              className="brand-gradient text-[#0F172A] font-sans font-bold text-sm px-5 py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-98 transition-all shadow-lg shadow-primary/10"
            >
              <Plus className="w-4 h-4" />
              Add Birthday
            </button>
            <button
              onClick={onSync}
              disabled={syncState.status === 'syncing'}
              className="bg-transparent border border-primary text-primary font-sans font-semibold text-sm px-5 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/10 active:scale-98 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
              Sync Now
            </button>
          </div>
        </div>
      </div>

      {/* 2. Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Birthdays */}
        <div 
          onClick={() => setScreen('birthdays')}
          className="glass-card rounded-xl p-4 flex flex-col justify-between cursor-pointer transition-all"
        >
          <span className="font-sans text-xs font-semibold text-slate-400 uppercase tracking-wider">Total</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="font-display font-extrabold text-3xl text-slate-100">{totalCount}</span>
            <Cake className="w-5 h-5 text-primary opacity-60" />
          </div>
        </div>

        {/* Next Up */}
        <div className="glass-card rounded-xl p-4 flex flex-col justify-between">
          <span className="font-sans text-xs font-semibold text-slate-400 uppercase tracking-wider">Next Up</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="font-display font-extrabold text-3xl text-slate-100">{nextUpText}</span>
            <Clock className="w-5 h-5 text-secondary opacity-60" />
          </div>
        </div>

        {/* This Month */}
        <div 
          onClick={() => {
            onSelectGroup(null);
            setScreen('birthdays');
          }}
          className="glass-card rounded-xl p-4 flex flex-col justify-between cursor-pointer transition-all"
        >
          <span className="font-sans text-xs font-semibold text-slate-400 uppercase tracking-wider">This Month</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="font-display font-extrabold text-3xl text-slate-100">{thisMonthCount}</span>
            <Calendar className="w-5 h-5 text-amber-400 opacity-60" />
          </div>
        </div>

        {/* Groups */}
        <div 
          onClick={() => setScreen('settings')}
          className="glass-card rounded-xl p-4 flex flex-col justify-between cursor-pointer transition-all"
        >
          <span className="font-sans text-xs font-semibold text-slate-400 uppercase tracking-wider">Groups</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="font-display font-extrabold text-3xl text-slate-100">{groupsCount}</span>
            <Users className="w-5 h-5 text-purple-400 opacity-60" />
          </div>
        </div>
      </div>

      {/* 3. Group Filters Horizontal List */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        <button
          onClick={() => {
            onSelectGroup(null);
            setScreen('birthdays');
          }}
          className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 rounded-full px-4 py-1.5 font-sans font-semibold text-xs whitespace-nowrap transition-all"
        >
          All Connections
        </button>
        {groups.map((group) => {
          const groupCount = birthdays.filter(b => b.group_id === group.id).length;
          return (
            <button
              key={group.id}
              onClick={() => {
                onSelectGroup(group.id);
                setScreen('birthdays');
              }}
              className="bg-slate-800/80 hover:bg-slate-850 text-slate-300 hover:text-slate-100 border border-slate-700/60 rounded-full px-4 py-1.5 font-sans text-xs whitespace-nowrap transition-all flex items-center gap-1.5"
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: group.color }} />
              {group.name}
              <span className="text-[10px] text-slate-500 font-bold bg-slate-900/60 px-1.5 py-0.5 rounded-md">{groupCount}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Upcoming & Groups Sidebar (2-Column Desktop Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Birthdays (2/3 width) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-slate-100 flex items-center gap-2">
              <Cake className="w-5 h-5 text-primary" />
              Upcoming Birthdays
            </h2>
            <button 
              onClick={() => setScreen('birthdays')}
              className="text-primary hover:text-primary/80 font-sans font-semibold text-xs flex items-center gap-0.5"
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {displayUpcoming.length === 0 ? (
            <EmptyState
              type="birthdays"
              title="No upcoming birthdays"
              description="Keep your circle complete! Add birth dates or sync with Google."
              actionText="Add Birthday"
              onAction={onAddBirthday}
            />
          ) : (
            <div className="space-y-2.5">
              {displayUpcoming.map((b) => {
                const days = getDaysUntil(b.birth_month, b.birth_day);
                const turning = getAgeTurning(b.birth_year, b.birth_month, b.birth_day);
                const group = b.group_id ? groupMap.get(b.group_id) : null;
                const initials = getInitials(b.person_name);

                return (
                  <div
                    key={b.id}
                    onClick={() => onEditBirthday(b)}
                    className="glass-card rounded-xl p-4 flex items-center justify-between hover:bg-slate-800/20 cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar container */}
                      <div 
                        className="w-11 h-11 rounded-full flex items-center justify-center font-display font-extrabold text-sm border shrink-0"
                        style={{
                          backgroundColor: `${group ? group.color : '#334155'}20`,
                          color: group ? group.color : '#cbd5e1',
                          borderColor: `${group ? group.color : '#334155'}40`
                        }}
                      >
                        {initials}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-display font-semibold text-sm text-slate-100 truncate">{b.person_name}</span>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: group ? group.color : '#475569' }} />
                        </div>
                        <span className="font-sans text-xs text-slate-400">
                          {formatMonthDay(b.birth_month, b.birth_day)} • {turning !== null ? `Turning ${turning}` : 'Year Unknown'}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`font-sans font-bold text-xs px-2.5 py-1 rounded-full border whitespace-nowrap ${
                          days === 0
                            ? 'bg-primary/15 text-primary border-primary/30 animate-pulse'
                            : 'bg-slate-800/80 text-slate-300 border-slate-700/60'
                        }`}
                      >
                        {days === 0 ? 'Today!' : `${days} days`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sync Status Sidebar (1/3 width) */}
        <div className="space-y-4">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-100">Sync Status</h2>
            
            <div className="glass-card rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs text-slate-400">Google Connection:</span>
                <span className={`font-sans font-bold text-xs px-2.5 py-1 rounded-full border ${
                  syncState.status === 'connected' ? 'bg-[#38EFA2]/15 text-[#38EFA2] border-[#38EFA2]/30' :
                  syncState.status === 'syncing' ? 'bg-[#22C7F8]/15 text-[#22C7F8] border-[#22C7F8]/30 animate-pulse' :
                  'bg-red-500/15 text-red-400 border-red-500/30'
                }`}>
                  {syncState.status === 'connected' ? '● Connected' :
                   syncState.status === 'syncing' ? '● Syncing...' :
                   '● Error'}
                </span>
              </div>

              <div className="space-y-1">
                <span className="font-sans text-[11px] text-slate-500 block uppercase tracking-wider">Connected Account</span>
                <span className="font-sans text-xs text-slate-200 block">hossainmdbsabbir@gmail.com</span>
              </div>

              <div className="space-y-1">
                <span className="font-sans text-[11px] text-slate-500 block uppercase tracking-wider">Last Synced Time</span>
                <span className="font-sans text-xs text-slate-200 block">
                  {syncState.last_sync_at ? new Date(syncState.last_sync_at).toLocaleString() : 'Never synced'}
                </span>
              </div>

              {syncState.error_message && (
                <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">
                  {syncState.error_message}
                </div>
              )}

              <button
                onClick={onSync}
                disabled={syncState.status === 'syncing'}
                className="w-full flex items-center justify-center gap-2 py-2.5 mt-2 rounded-xl border border-slate-700 hover:border-primary text-slate-300 hover:text-primary bg-slate-900/40 hover:bg-slate-900 transition-all font-sans font-semibold text-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
                Trigger Incremental Sync
              </button>
            </div>
          </div>
          
          {/* Calendar Synced Bottom Banner */}
          <div className="flex justify-center">
            <div className="flex items-center gap-1.5 bg-[#122131]/60 border border-slate-800 px-4 py-2.5 rounded-full">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="font-sans text-xs text-slate-400">Synced with Google: 2 mins ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
