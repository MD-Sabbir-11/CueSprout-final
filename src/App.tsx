import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CalendarHeart, 
  LayoutDashboard, 
  Cake, 
  Calendar as CalendarIcon, 
  Settings as SettingsIcon, 
  Menu, 
  X, 
  RefreshCw,
  Bell,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

import { Group, UserPreferences, SyncState, Birthday } from './types';
import { mockDatabase } from './lib/mockDatabase';
import { DashboardContent } from './components/dashboard/DashboardContent';
import { BirthdaysContent } from './components/birthdays/BirthdaysContent';
import { CalendarView } from './components/calendar/CalendarView';
import { SettingsContent } from './components/settings/SettingsContent';
import { BirthdayDialog } from './components/birthdays/BirthdayDialogs';

export default function App() {
  // Navigation screen state
  const [screen, setScreen] = useState<'dashboard' | 'birthdays' | 'calendar' | 'settings'>('dashboard');

  // Mobile bottom navigator visibility states
  const [isNavVisible, setIsNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // If we are near the very top of the page, keep it visible
      if (currentScrollY < 10) {
        setIsNavVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      // Determine scrolling direction with a small threshold of 5px to prevent jitter
      if (currentScrollY > lastScrollY.current + 5) {
        // Scrolling down -> hide the bottom bar
        setIsNavVisible(false);
      } else if (currentScrollY < lastScrollY.current - 5) {
        // Scrolling up -> show the bottom bar
        setIsNavVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Show bottom bar when page/screen changes
  useEffect(() => {
    setIsNavVisible(true);
  }, [screen]);
  
  // Database mock states
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    clerk_user_id: 'user_1',
    notification_email: true,
    notification_push: true,
    default_reminder_days: 7,
    theme: 'dark'
  });
  const [syncState, setSyncState] = useState<SyncState>({
    clerk_user_id: 'user_1',
    calendar_id: 'primary',
    last_sync_at: null,
    sync_token: null,
    status: 'idle',
    error_message: null
  });

  // Filtering / Modal states
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [birthdayToEdit, setBirthdayToEdit] = useState<Birthday | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Load state on mount
  useEffect(() => {
    setBirthdays(mockDatabase.getBirthdays());
    setGroups(mockDatabase.getGroups());
    setPreferences(mockDatabase.getPreferences());
    setSyncState(mockDatabase.getSyncState());
  }, []);

  // Quick helper to show a toast message
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 1. Google Calendar Synchronizer (Simulated)
  const handleSync = () => {
    setSyncState(prev => ({ ...prev, status: 'syncing' }));
    showToast("Starting Google Calendar synchronization...", "info");

    setTimeout(() => {
      // Simulate adding, updating, or deleting from a Google account
      const currentBirthdays = mockDatabase.getBirthdays();
      const randomAction = Math.random();

      let message = "";
      if (randomAction < 0.3) {
        // Simulating 1 added
        const newEventId = `g-event-${Date.now()}`;
        const simulatedNewBday: Birthday = {
          id: `b-${Date.now()}`,
          clerk_user_id: 'user_1',
          google_event_id: newEventId,
          person_name: 'Sophia Williams',
          birth_month: 7,
          birth_day: 15,
          birth_year: 1995,
          group_id: 'g-friends',
          reminder_days: 7,
          last_synced_at: new Date().toISOString()
        };
        const updatedBdays = [simulatedNewBday, ...currentBirthdays];
        setBirthdays(updatedBdays);
        mockDatabase.saveBirthdays(updatedBdays);
        message = "Sync complete: 8 birthdays — 1 added · 0 updated · 0 removed";
      } else if (randomAction < 0.6 && currentBirthdays.length > 2) {
        // Simulating 1 removed
        const updatedBdays = currentBirthdays.slice(1);
        setBirthdays(updatedBdays);
        mockDatabase.saveBirthdays(updatedBdays);
        message = `Sync complete: ${updatedBdays.length} birthdays — 0 added · 0 updated · 1 removed`;
      } else {
        // Simulating 0 modifications
        message = `Sync complete: ${currentBirthdays.length} birthdays — 0 added · 0 updated · 0 removed`;
      }

      const updatedSync: SyncState = {
        clerk_user_id: 'user_1',
        calendar_id: 'primary',
        last_sync_at: new Date().toISOString(),
        sync_token: 'st_token_renewed_' + Math.random().toString(36).substr(2, 5),
        status: 'connected',
        error_message: null
      };

      setSyncState(updatedSync);
      mockDatabase.saveSyncState(updatedSync);
      showToast(message, "success");
    }, 1500);
  };

  // 2. Birthday CRUD Operations
  const handleAddOrEditBirthday = (birthdayData: Omit<Birthday, 'id' | 'clerk_user_id' | 'google_event_id' | 'last_synced_at'> & { id?: string }) => {
    const currentBdays = [...birthdays];

    if (birthdayData.id) {
      // Edit Mode
      const index = currentBdays.findIndex(b => b.id === birthdayData.id);
      if (index !== -1) {
        const existing = currentBdays[index];
        currentBdays[index] = {
          ...existing,
          person_name: birthdayData.person_name,
          birth_month: birthdayData.birth_month,
          birth_day: birthdayData.birth_day,
          birth_year: birthdayData.birth_year,
          group_id: birthdayData.group_id,
          reminder_days: birthdayData.reminder_days,
          last_synced_at: new Date().toISOString()
        };
        showToast(`Successfully updated ${birthdayData.person_name}'s birthday details.`);
      }
    } else {
      // Add Mode
      const newBday: Birthday = {
        id: `b-${Date.now()}`,
        clerk_user_id: 'user_1',
        google_event_id: `g-event-${Date.now()}`,
        person_name: birthdayData.person_name,
        birth_month: birthdayData.birth_month,
        birth_day: birthdayData.birth_day,
        birth_year: birthdayData.birth_year,
        group_id: birthdayData.group_id,
        reminder_days: birthdayData.reminder_days,
        last_synced_at: new Date().toISOString()
      };
      currentBdays.unshift(newBday);
      showToast(`Added ${birthdayData.person_name} to Google Calendar.`);
    }

    setBirthdays(currentBdays);
    mockDatabase.saveBirthdays(currentBdays);
    setBirthdayToEdit(null);
  };

  const handleDeleteBirthday = (birthdayId: string) => {
    const target = birthdays.find(b => b.id === birthdayId);
    const updated = birthdays.filter(b => b.id !== birthdayId);
    setBirthdays(updated);
    mockDatabase.saveBirthdays(updated);
    if (target) {
      showToast(`Removed ${target.person_name} from Google Calendar.`, "info");
    }
  };

  // 3. Custom Group Operations
  const handleAddGroup = (name: string, color: string) => {
    const newGroup: Group = {
      id: `g-${Date.now()}`,
      clerk_user_id: 'user_1',
      name,
      color,
      sort_order: groups.length
    };
    const updated = [...groups, newGroup];
    setGroups(updated);
    mockDatabase.saveGroups(updated);
    showToast(`Created new group: "${name}"`);
  };

  const handleEditGroup = (id: string, name: string, color: string) => {
    const updated = groups.map(g => g.id === id ? { ...g, name, color } : g);
    setGroups(updated);
    mockDatabase.saveGroups(updated);
    showToast(`Updated group category: "${name}"`);
  };

  const handleDeleteGroup = (id: string) => {
    const targetGroup = groups.find(g => g.id === id);
    const updatedGroups = groups.filter(g => g.id !== id);
    setGroups(updatedGroups);
    mockDatabase.saveGroups(updatedGroups);

    // Update birthdays under this group to null (ON DELETE SET NULL cascade simulation)
    const updatedBdays = birthdays.map(b => b.group_id === id ? { ...b, group_id: null } : b);
    setBirthdays(updatedBdays);
    mockDatabase.saveBirthdays(updatedBdays);

    if (targetGroup) {
      showToast(`Deleted group "${targetGroup.name}". Birthday references set to null.`, "info");
    }
  };

  // 4. Save User Preferences
  const handleSavePreferences = (updatedPrefs: UserPreferences) => {
    setPreferences(updatedPrefs);
    mockDatabase.savePreferences(updatedPrefs);
    showToast("Application preferences saved successfully.");
  };

  const handleTriggerEditDialog = (birthday: Birthday) => {
    setBirthdayToEdit(birthday);
    setIsDialogOpen(true);
  };

  // Title of current screen
  const getPageTitle = () => {
    switch (screen) {
      case 'dashboard': return 'Dashboard';
      case 'birthdays': return 'Birthdays List';
      case 'calendar': return 'Monthly Calendar';
      case 'settings': return 'Settings';
    }
  };

  // Dynamic Navigation Element Helper
  // If we are in 'calendar' screen, nav elements MUST be <li> tags (per navigation flow specifications).
  // Otherwise, they should be <a> tags.
  const NavItem = ({ target, icon, label }: { target: typeof screen; icon: string; label: string }) => {
    const isActive = screen === target;
    const isCalendarScreen = screen === 'calendar';

    const content = (
      <>
        <span className="material-symbols-outlined text-[22px] transition-colors shrink-0">
          {icon}
        </span>
        <span className="font-sans font-semibold text-xs tracking-wide">{label}</span>
        {isActive && (
          <span className="absolute right-0 w-1 h-4 rounded-l bg-primary hidden md:block" />
        )}
      </>
    );

    const activeStyles = isActive 
      ? "bg-primary/10 text-primary border-primary/20 md:border-r-4 md:border-r-primary" 
      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30";

    const baseStyles = "relative flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all cursor-pointer select-none";

    if (isCalendarScreen) {
      return (
        <li
          onClick={() => {
            setScreen(target);
            setIsMobileSidebarOpen(false);
          }}
          className={`${baseStyles} ${activeStyles}`}
        >
          {content}
        </li>
      );
    }

    return (
      <a
        onClick={() => {
          setScreen(target);
          setIsMobileSidebarOpen(false);
        }}
        className={`${baseStyles} ${activeStyles}`}
      >
        {content}
      </a>
    );
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col md:flex-row relative">
      {/* Background glow atmospheric layout */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -right-40 w-[450px] h-[450px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute top-1/2 -left-20 w-[380px] h-[380px] rounded-full bg-secondary/5 blur-[120px]" />
      </div>

      {/* A. Fixed Sidebar Desktop Layout */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0B0F19] border-r border-slate-800/80 p-5 shrink-0 h-screen sticky top-0 justify-between z-30">
        <div className="space-y-6">
          {/* Logo Header */}
          <div className="flex items-center gap-3 py-2 border-b border-slate-800/60">
            <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center text-[#0F172A] shadow-lg shadow-primary/10">
              <CalendarHeart className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg text-slate-100 block tracking-tight">CueSprout</span>
              <span className="font-sans text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Never Miss a Moment</span>
            </div>
          </div>

          {/* Navigation Items (Switched to <ul> wrapper if in calendar screen, <nav> otherwise) */}
          {screen === 'calendar' ? (
            <ul className="space-y-1.5">
              <NavItem target="dashboard" icon="dashboard" label="Dashboard" />
              <NavItem target="birthdays" icon="cake" label="Birthdays" />
              <NavItem target="calendar" icon="calendar_month" label="Calendar" />
              <NavItem target="settings" icon="settings" label="Settings" />
            </ul>
          ) : (
            <nav className="space-y-1.5">
              <NavItem target="dashboard" icon="dashboard" label="Dashboard" />
              <NavItem target="birthdays" icon="cake" label="Birthdays" />
              <NavItem target="calendar" icon="calendar_month" label="Calendar" />
              <NavItem target="settings" icon="settings" label="Settings" />
            </nav>
          )}
        </div>

        {/* Sync Info Footer */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-sans text-xs font-semibold text-slate-300">Synced with Google</span>
          </div>
          <p className="font-sans text-[11px] text-slate-500">
            Google Calendar events are refreshed. Keep CueSprout updated.
          </p>
        </div>
      </aside>

      {/* B. Sticky Topbar & Mobile Layout */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        <header className="bg-[#0B0F19]/80 backdrop-blur-md border-b border-slate-800/80 sticky top-0 px-4 md:px-8 py-3.5 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Hamburger */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-1.5 md:hidden text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-display font-bold text-base md:text-lg text-slate-100 flex items-center gap-2">
              {getPageTitle()}
            </h2>
          </div>

          {/* User Details Dropdown Mock */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <span className="font-sans font-semibold text-xs text-slate-200 block">Md Sabbir Hossain</span>
              <span className="font-sans text-[10px] text-slate-500 block">hossainmdbsabbir@gmail.com</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
              <img 
                src="https://lh3.googleusercontent.com/a/ALm5wu0_p_fN4vD7l19GvR8vWshwYh3-mN4hBqfUv7v_=s96-c" 
                alt="Profile" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback if image not loaded
                  e.currentTarget.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100";
                }}
              />
            </div>
          </div>
        </header>

        {/* C. Slide-in Drawer Mobile Navigation Menu */}
        <AnimatePresence>
          {isMobileSidebarOpen && (
            <div className="fixed inset-0 z-40 md:hidden">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileSidebarOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              />

              {/* Drawer Container */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 180 }}
                className="fixed top-0 left-0 bottom-0 w-64 bg-[#0B0F19] p-5 flex flex-col justify-between border-r border-slate-800 shadow-2xl"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg brand-gradient flex items-center justify-center text-[#0F172A]">
                        <CalendarHeart className="w-4.5 h-4.5" />
                      </div>
                      <span className="font-display font-bold text-sm text-slate-100">CueSprout</span>
                    </div>
                    <button
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-100 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Mobile Navigation List */}
                  {screen === 'calendar' ? (
                    <ul className="space-y-1.5">
                      <NavItem target="dashboard" icon="dashboard" label="Dashboard" />
                      <NavItem target="birthdays" icon="cake" label="Birthdays" />
                      <NavItem target="calendar" icon="calendar_month" label="Calendar" />
                      <NavItem target="settings" icon="settings" label="Settings" />
                    </ul>
                  ) : (
                    <nav className="space-y-1.5">
                      <NavItem target="dashboard" icon="dashboard" label="Dashboard" />
                      <NavItem target="birthdays" icon="cake" label="Birthdays" />
                      <NavItem target="calendar" icon="calendar_month" label="Calendar" />
                      <NavItem target="settings" icon="settings" label="Settings" />
                    </nav>
                  )}
                </div>

                <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                  <span className="font-sans text-[10px] text-slate-400 block font-semibold mb-1 uppercase tracking-wider">
                    Synced Account
                  </span>
                  <span className="font-sans text-xs text-slate-300 block truncate">hossainmdbsabbir@gmail.com</span>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* D. Main Content Layout Area */}
        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {screen === 'dashboard' && (
                <DashboardContent
                  birthdays={birthdays}
                  groups={groups}
                  syncState={syncState}
                  onSync={handleSync}
                  onAddBirthday={() => {
                    setBirthdayToEdit(null);
                    setIsDialogOpen(true);
                  }}
                  onEditBirthday={handleTriggerEditDialog}
                  onSelectGroup={(groupId) => {
                    setSelectedGroupId(groupId);
                    setScreen('birthdays');
                  }}
                  setScreen={setScreen}
                />
              )}

              {screen === 'birthdays' && (
                <BirthdaysContent
                  birthdays={birthdays}
                  groups={groups}
                  selectedGroupId={selectedGroupId}
                  onSelectGroup={setSelectedGroupId}
                  onAddBirthday={() => {
                    setBirthdayToEdit(null);
                    setIsDialogOpen(true);
                  }}
                  onEditBirthday={handleTriggerEditDialog}
                  onDeleteBirthday={handleDeleteBirthday}
                />
              )}

              {screen === 'calendar' && (
                <CalendarView
                  birthdays={birthdays}
                  groups={groups}
                  onAddBirthday={() => {
                    setBirthdayToEdit(null);
                    setIsDialogOpen(true);
                  }}
                  setScreen={setScreen}
                />
              )}

              {screen === 'settings' && (
                <SettingsContent
                  groups={groups}
                  preferences={preferences}
                  syncState={syncState}
                  onSavePreferences={handleSavePreferences}
                  onAddGroup={handleAddGroup}
                  onEditGroup={handleEditGroup}
                  onDeleteGroup={handleDeleteGroup}
                  onSync={handleSync}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* E. Floating Mobile Bottom navigation bar for Dashboard and Settings SCREENS (with active highlights) */}
        {screen !== 'calendar' ? (
          <nav className={`md:hidden fixed bottom-0 left-0 w-full bg-[#0B0F19]/90 backdrop-blur-md border-t border-slate-800/80 px-4 py-2 flex justify-between items-center z-30 shadow-lg transition-transform duration-300 ease-in-out ${
            isNavVisible ? 'translate-y-0' : 'translate-y-full'
          }`}>
            <a
              onClick={() => setScreen('dashboard')}
              className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                screen === 'dashboard' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">dashboard</span>
              <span className="font-sans text-[10px] font-bold">Dashboard</span>
            </a>
            <a
              onClick={() => {
                setSelectedGroupId(null);
                setScreen('birthdays');
              }}
              className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                screen === 'birthdays' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">cake</span>
              <span className="font-sans text-[10px] font-bold">Birthdays</span>
            </a>
            <a
              onClick={() => setScreen('calendar')}
              className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                screen === 'calendar' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">calendar_month</span>
              <span className="font-sans text-[10px] font-bold">Calendar</span>
            </a>
            <a
              onClick={() => setScreen('settings')}
              className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                screen === 'settings' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">settings</span>
              <span className="font-sans text-[10px] font-bold">Settings</span>
            </a>
          </nav>
        ) : (
          /* Mobile Bottom nav bar in Calendar screen (renders exactly as <li> tags per xpath specifications) */
          <nav className={`md:hidden fixed bottom-0 left-0 w-full bg-[#0B0F19]/90 backdrop-blur-md border-t border-slate-800/80 px-4 py-2 z-30 shadow-lg transition-transform duration-300 ease-in-out ${
            isNavVisible ? 'translate-y-0' : 'translate-y-full'
          }`}>
            <ul className="flex justify-between items-center w-full">
              <li
                onClick={() => setScreen('dashboard')}
                className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                  screen === 'dashboard' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">dashboard</span>
                <span className="font-sans text-[10px] font-bold">Dashboard</span>
              </li>
              <li
                onClick={() => {
                  setSelectedGroupId(null);
                  setScreen('birthdays');
                }}
                className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                  screen === 'birthdays' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">cake</span>
                <span className="font-sans text-[10px] font-bold">Birthdays</span>
              </li>
              <li
                onClick={() => setScreen('calendar')}
                className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                  screen === 'calendar' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                <span className="font-sans text-[10px] font-bold">Calendar</span>
              </li>
              <li
                onClick={() => setScreen('settings')}
                className={`flex flex-col items-center gap-1 cursor-pointer p-2 flex-1 rounded-xl transition-all ${
                  screen === 'settings' ? 'text-primary' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">settings</span>
                <span className="font-sans text-[10px] font-bold">Settings</span>
              </li>
            </ul>
          </nav>
        )}
      </div>

      {/* F. Combined Add / Edit Birthday dialog modal overlay */}
      <BirthdayDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setBirthdayToEdit(null);
        }}
        onSubmit={handleAddOrEditBirthday}
        groups={groups}
        birthdayToEdit={birthdayToEdit}
      />

      {/* G. Floating Interactive toast container */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 md:bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl border bg-slate-900 border-slate-700/80 shadow-2xl max-w-sm"
          >
            {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
            {toast.type === 'error' && <XCircle className="w-5 h-5 text-red-400 shrink-0" />}
            {toast.type === 'info' && <AlertCircle className="w-5 h-5 text-secondary shrink-0" />}
            <span className="font-sans text-xs font-semibold text-slate-100">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
