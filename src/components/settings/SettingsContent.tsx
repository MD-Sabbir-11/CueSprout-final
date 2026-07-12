import React, { useState } from 'react';
import { Calendar, Users, Bell, Mail, Smartphone, Plus, Edit2, Trash2, LogOut, Check } from 'lucide-react';
import { Group, UserPreferences, SyncState } from '../../types';

interface SettingsContentProps {
  groups: Group[];
  preferences: UserPreferences;
  syncState: SyncState;
  onSavePreferences: (prefs: UserPreferences) => void;
  onAddGroup: (name: string, color: string) => void;
  onEditGroup: (id: string, name: string, color: string) => void;
  onDeleteGroup: (id: string) => void;
  onSync: () => void;
}

const PRESET_COLORS = [
  '#38EFA2', // Mint
  '#22C7F8', // Sky Blue
  '#FBBF24', // Amber
  '#A855F7', // Purple
  '#EC4899', // Pink
  '#EF4444', // Red
  '#F97316', // Orange
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#64748B'  // Slate
];

export const SettingsContent: React.FC<SettingsContentProps> = ({
  groups,
  preferences,
  syncState,
  onSavePreferences,
  onAddGroup,
  onEditGroup,
  onDeleteGroup,
  onSync
}) => {
  // Notification Preferences form states
  const [emailAlerts, setEmailAlerts] = useState(preferences.notification_email);
  const [pushAlerts, setPushAlerts] = useState(preferences.notification_push);
  const [defaultDays, setDefaultDays] = useState(preferences.default_reminder_days);

  // Group modal states
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#38EFA2');

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePreferences({
      ...preferences,
      notification_email: emailAlerts,
      notification_push: pushAlerts,
      default_reminder_days: defaultDays
    });
  };

  const handleOpenAddGroup = () => {
    setEditingGroupId(null);
    setGroupName('');
    setSelectedColor('#38EFA2');
    setIsGroupModalOpen(true);
  };

  const handleOpenEditGroup = (group: Group) => {
    setEditingGroupId(group.id);
    setGroupName(group.name);
    setSelectedColor(group.color);
    setIsGroupModalOpen(true);
  };

  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    if (editingGroupId) {
      onEditGroup(editingGroupId, groupName.trim(), selectedColor);
    } else {
      onAddGroup(groupName.trim(), selectedColor);
    }
    setIsGroupModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Page Title */}
      <div>
        <h1 className="font-display font-extrabold text-3xl text-slate-100 tracking-tight">Settings</h1>
        <p className="font-sans text-sm text-slate-400 mt-1">Configure integrations, groups, and reminders</p>
      </div>

      {/* 1. Google Calendar Integration Section */}
      <section className="space-y-3">
        <h2 className="font-display font-semibold text-xs text-slate-400 uppercase tracking-wider pl-1">Integrations</h2>
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
            <div className="w-12 h-12 rounded-full bg-[#122131] border border-[#22C7F8]/20 flex items-center justify-center text-[#22C7F8] shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-sm text-slate-100">Google Calendar</h3>
              <p className="font-sans text-xs text-slate-400 truncate">Connected as hossainmdbsabbir@gmail.com</p>
            </div>
            <span className="font-sans font-bold text-[10px] px-2 py-0.5 rounded-full bg-[#38EFA2]/15 text-[#38EFA2] border border-[#38EFA2]/20">
              Active
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="font-sans text-xs text-slate-200 font-semibold block">Auto-Sync Birthday Events</span>
              <span className="font-sans text-[11px] text-slate-400">Regularly scan calendar events background</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-10 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <span className="font-sans text-xs text-slate-400">
              Last Sync Token: <code className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-slate-400 font-mono">cuesprout_birthday=1</code>
            </span>
            <button
              onClick={onSync}
              className="text-primary hover:text-primary/80 font-sans font-bold text-xs flex items-center gap-1.5 self-end sm:self-auto"
            >
              Force full re-sync
            </button>
          </div>
        </div>
      </section>

      {/* 2. Group Management Section */}
      <section className="space-y-3">
        <h2 className="font-display font-semibold text-xs text-slate-400 uppercase tracking-wider pl-1">Group Management</h2>
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="space-y-3">
            {groups.map((group) => (
              <div key={group.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/80">
                <div className="flex items-center gap-3">
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: group.color }} />
                  <span className="font-display font-semibold text-sm text-slate-200">{group.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEditGroup(group)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete the group "${group.name}"? Birthdays in this group will not be deleted, but will have no group.`)) {
                        onDeleteGroup(group.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleOpenAddGroup}
            className="w-full py-3 rounded-xl border border-primary text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-1.5 font-sans font-bold text-xs uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            Add Group Category
          </button>
        </div>
      </section>

      {/* 3. Notification Preferences Form */}
      <form onSubmit={handleSavePrefs} className="space-y-3">
        <h2 className="font-display font-semibold text-xs text-slate-400 uppercase tracking-wider pl-1">Preferences</h2>
        <div className="glass-card rounded-2xl p-5 space-y-4">
          
          {/* Email notifications checkbox */}
          <div className="flex items-center justify-between py-1 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-slate-400" />
              <div>
                <span className="font-sans text-xs text-slate-200 font-semibold block">Email Reminders</span>
                <span className="font-sans text-[10px] text-slate-500">Sends alerts to registered Clerk email</span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={() => setEmailAlerts(!emailAlerts)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
            </label>
          </div>

          {/* Push notifications checkbox */}
          <div className="flex items-center justify-between py-1 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-slate-400" />
              <div>
                <span className="font-sans text-xs text-slate-200 font-semibold block">Push Notifications</span>
                <span className="font-sans text-[10px] text-slate-500">Enable live desktop popup notifications</span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={pushAlerts}
                onChange={() => setPushAlerts(!pushAlerts)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
            </label>
          </div>

          {/* Default reminder days input */}
          <div className="flex flex-col gap-2 py-1">
            <label className="font-sans text-xs font-semibold text-slate-300">Default Reminder Days Before</label>
            <input
              type="number"
              min="0"
              max="60"
              value={defaultDays}
              onChange={(e) => setDefaultDays(Math.max(0, parseInt(e.target.value) || 0))}
              className="bg-slate-900/60 border border-slate-800 focus:border-primary focus:ring-0 text-slate-200 px-3.5 py-2.5 w-full rounded-xl transition-colors font-sans text-xs"
              placeholder="e.g. 7"
            />
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className="w-full py-3 bg-primary text-[#0F172A] hover:bg-primary/90 font-sans font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-primary/10 mt-2"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* 4. Logout trigger */}
      <button
        onClick={() => alert("Simulated Clerk Log Out successful.")}
        className="w-full py-4 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 font-sans font-bold text-xs uppercase tracking-wider"
      >
        <LogOut className="w-4 h-4" />
        Log Out of CueSprout
      </button>

      {/* Custom Group Modal */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070b15]/70 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-slate-700/60 bg-[#0F172A] p-6 shadow-2xl space-y-4">
            <h3 className="font-display font-bold text-base text-slate-100">
              {editingGroupId ? 'Edit Group category' : 'Create New Group'}
            </h3>

            <form onSubmit={handleGroupSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Group Name
                </label>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Family, Friends, Co-workers..."
                  className="w-full font-sans text-xs bg-slate-900 text-slate-100 border border-slate-700 rounded-xl px-3 py-2.5 placeholder-slate-500 focus:outline-none focus:border-primary"
                />
              </div>

              {/* Presets Color Picker */}
              <div>
                <label className="block font-sans text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Accent Color
                </label>
                <div className="grid grid-cols-5 gap-2.5">
                  {PRESET_COLORS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSelectedColor(col)}
                      className="w-8 h-8 rounded-full border border-slate-850 flex items-center justify-center shrink-0 transition-all hover:scale-105"
                      style={{ backgroundColor: col }}
                    >
                      {selectedColor === col && (
                        <Check className="w-4 h-4 text-[#0F172A] stroke-[3]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-sans text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary text-[#0F172A] hover:bg-primary/90 px-4 py-2 rounded-lg text-xs font-sans font-bold"
                >
                  {editingGroupId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
