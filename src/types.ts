export interface Group {
  id: string;
  clerk_user_id: string;
  name: string;
  color: string;
  sort_order: number;
  created_at?: string;
}

export interface UserPreferences {
  clerk_user_id: string;
  notification_email: boolean;
  notification_push: boolean;
  default_reminder_days: number;
  theme: 'dark' | 'light';
  created_at?: string;
  updated_at?: string;
}

export interface SyncState {
  clerk_user_id: string;
  calendar_id: string;
  last_sync_at: string | null;
  sync_token: string | null;
  status: 'idle' | 'syncing' | 'error' | 'connected';
  error_message: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Birthday {
  id: string;
  clerk_user_id: string;
  google_event_id: string;
  person_name: string;
  birth_month: number; // 1-12
  birth_day: number; // 1-31
  birth_year: number | null; // null if unknown
  group_id: string | null;
  reminder_days: number;
  last_synced_at: string | null;
  created_at?: string;
}
