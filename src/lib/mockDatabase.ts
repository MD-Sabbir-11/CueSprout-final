import { Group, UserPreferences, SyncState, Birthday } from '../types';

const STORAGE_KEY_GROUPS = 'cuesprout_groups';
const STORAGE_KEY_PREFS = 'cuesprout_prefs';
const STORAGE_KEY_SYNC = 'cuesprout_sync';
const STORAGE_KEY_BDAYS = 'cuesprout_birthdays';

// Pre-seeded groups
const DEFAULT_GROUPS: Group[] = [
  { id: 'g-family', clerk_user_id: 'user_1', name: 'Family', color: '#38EFA2', sort_order: 0 },
  { id: 'g-friends', clerk_user_id: 'user_1', name: 'Friends', color: '#FBBF24', sort_order: 1 },
  { id: 'g-work', clerk_user_id: 'user_1', name: 'Work', color: '#22C7F8', sort_order: 2 },
  { id: 'g-relatives', clerk_user_id: 'user_1', name: 'Relatives', color: '#A855F7', sort_order: 3 }
];

// Pre-seeded birthdays relative to current date July 12, 2026
const DEFAULT_BIRTHDAYS: Birthday[] = [
  {
    id: 'b-elena',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-elena',
    person_name: 'Elena Kolar',
    birth_month: 7,
    birth_day: 12,
    birth_year: 1998,
    group_id: 'g-friends',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  },
  {
    id: 'b-sarah-j',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-sarah-j',
    person_name: 'Sarah Jenkins',
    birth_month: 7,
    birth_day: 16,
    birth_year: 1994,
    group_id: 'g-family',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  },
  {
    id: 'b-mike',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-mike',
    person_name: 'Mike Ross',
    birth_month: 7,
    birth_day: 22,
    birth_year: 1997,
    group_id: 'g-work',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  },
  {
    id: 'b-marcus',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-marcus',
    person_name: 'Marcus Johnson',
    birth_month: 7,
    birth_day: 26,
    birth_year: 1992,
    group_id: 'g-family',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  },
  {
    id: 'b-anna',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-anna',
    person_name: 'Anna Lee',
    birth_month: 7,
    birth_day: 29,
    birth_year: 1981,
    group_id: 'g-family',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  },
  {
    id: 'b-david',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-david',
    person_name: 'David Chen',
    birth_month: 8,
    birth_day: 2,
    birth_year: 1985,
    group_id: 'g-relatives',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  },
  {
    id: 'b-sarah-r',
    clerk_user_id: 'user_1',
    google_event_id: 'g-event-sarah-r',
    person_name: 'Sarah Reynolds',
    birth_month: 8,
    birth_day: 5,
    birth_year: 1997,
    group_id: 'g-family',
    reminder_days: 7,
    last_synced_at: new Date('2026-07-12T00:36:00').toISOString()
  }
];

export const mockDatabase = {
  getGroups(): Group[] {
    const stored = localStorage.getItem(STORAGE_KEY_GROUPS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(DEFAULT_GROUPS));
      return DEFAULT_GROUPS;
    }
    return JSON.parse(stored);
  },

  saveGroups(groups: Group[]): void {
    localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(groups));
  },

  getPreferences(): UserPreferences {
    const stored = localStorage.getItem(STORAGE_KEY_PREFS);
    if (!stored) {
      const defaultPrefs: UserPreferences = {
        clerk_user_id: 'user_1',
        notification_email: true,
        notification_push: true,
        default_reminder_days: 7,
        theme: 'dark'
      };
      localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(defaultPrefs));
      return defaultPrefs;
    }
    return JSON.parse(stored);
  },

  savePreferences(prefs: UserPreferences): void {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
  },

  getSyncState(): SyncState {
    const stored = localStorage.getItem(STORAGE_KEY_SYNC);
    if (!stored) {
      const defaultSync: SyncState = {
        clerk_user_id: 'user_1',
        calendar_id: 'primary',
        last_sync_at: new Date('2026-07-12T00:36:00').toISOString(),
        sync_token: 'st_token_123',
        status: 'connected',
        error_message: null
      };
      localStorage.setItem(STORAGE_KEY_SYNC, JSON.stringify(defaultSync));
      return defaultSync;
    }
    return JSON.parse(stored);
  },

  saveSyncState(sync: SyncState): void {
    localStorage.setItem(STORAGE_KEY_SYNC, JSON.stringify(sync));
  },

  getBirthdays(): Birthday[] {
    const stored = localStorage.getItem(STORAGE_KEY_BDAYS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY_BDAYS, JSON.stringify(DEFAULT_BIRTHDAYS));
      return DEFAULT_BIRTHDAYS;
    }
    return JSON.parse(stored);
  },

  saveBirthdays(birthdays: Birthday[]): void {
    localStorage.setItem(STORAGE_KEY_BDAYS, JSON.stringify(birthdays));
  }
};
