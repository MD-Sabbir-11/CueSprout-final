import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Users, Bell, Mail, Smartphone } from 'lucide-react';
import { Birthday, Group } from '../../types';

interface BirthdayDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (birthdayData: Omit<Birthday, 'id' | 'clerk_user_id' | 'google_event_id' | 'last_synced_at'> & { id?: string }) => void;
  groups: Group[];
  birthdayToEdit?: Birthday | null;
}

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
];

export const BirthdayDialog: React.FC<BirthdayDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  groups,
  birthdayToEdit
}) => {
  const [personName, setPersonName] = useState('');
  const [birthMonth, setBirthMonth] = useState<number>(7); // Default to July
  const [birthDay, setBirthDay] = useState<number>(12); // Default to 12
  const [birthYear, setBirthYear] = useState<string>('');
  const [groupId, setGroupId] = useState<string>('');
  const [reminderDays, setReminderDays] = useState<number>(7);
  const [notificationEmail, setNotificationEmail] = useState(true);
  const [notificationPush, setNotificationPush] = useState(true);
  const [error, setError] = useState('');

  // Pre-fill if in Edit Mode
  useEffect(() => {
    if (birthdayToEdit) {
      setPersonName(birthdayToEdit.person_name);
      setBirthMonth(birthdayToEdit.birth_month);
      setBirthDay(birthdayToEdit.birth_day);
      setBirthYear(birthdayToEdit.birth_year ? birthdayToEdit.birth_year.toString() : '');
      setGroupId(birthdayToEdit.group_id || '');
      setReminderDays(birthdayToEdit.reminder_days);
      // Notifications can be defaulted
      setError('');
    } else {
      // Clear fields for Add mode
      setPersonName('');
      setBirthMonth(7);
      setBirthDay(12);
      setBirthYear('');
      setGroupId('');
      setReminderDays(7);
      setError('');
    }
  }, [birthdayToEdit, isOpen]);

  // Dynamically calculate days in the selected month
  const getDaysInMonth = (month: number) => {
    if ([4, 6, 9, 11].includes(month)) return 30;
    if (month === 2) return 29; // Allow 29 for leap-year cases
    return 31;
  };

  const daysInMonth = getDaysInMonth(birthMonth);

  // Keep selected day inside bounds of selected month
  useEffect(() => {
    if (birthDay > daysInMonth) {
      setBirthDay(daysInMonth);
    }
  }, [birthMonth, daysInMonth, birthDay]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) {
      setError('Please enter a name');
      return;
    }

    const parsedYear = birthYear ? parseInt(birthYear) : null;
    const currentYear = 2026;

    if (parsedYear !== null && (isNaN(parsedYear) || parsedYear < 1900 || parsedYear > currentYear)) {
      setError(`Year must be between 1900 and ${currentYear}`);
      return;
    }

    onSubmit({
      id: birthdayToEdit?.id,
      person_name: personName.trim(),
      birth_month: birthMonth,
      birth_day: birthDay,
      birth_year: parsedYear,
      group_id: groupId || null,
      reminder_days: reminderDays
    });

    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#070b15]/80 backdrop-blur-md"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0F172A] p-6 shadow-2xl shadow-[#38EFA2]/5 z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center text-[#0F172A]">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-100">
                    {birthdayToEdit ? 'Edit Birthday' : 'Add Birthday'}
                  </h3>
                  <p className="font-sans text-xs text-slate-400">
                    {birthdayToEdit ? 'Update details synced to Google Calendar' : 'Create yearly recurring Google event'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              {error && (
                <div className="p-3 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                  {error}
                </div>
              )}

              {/* Name Field */}
              <div>
                <label className="block font-sans text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full font-sans bg-slate-900/60 text-slate-100 border border-slate-700 rounded-xl px-4 py-3 placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>

              {/* Date Pickers (Month & Day side-by-side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Month
                  </label>
                  <select
                    value={birthMonth}
                    onChange={(e) => setBirthMonth(parseInt(e.target.value))}
                    className="w-full font-sans bg-slate-900 text-slate-100 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all cursor-pointer"
                  >
                    {MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-sans text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Day
                  </label>
                  <select
                    value={birthDay}
                    onChange={(e) => setBirthDay(parseInt(e.target.value))}
                    className="w-full font-sans bg-slate-900 text-slate-100 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all cursor-pointer"
                  >
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional Birth Year */}
              <div>
                <label className="block font-sans text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Birth Year <span className="text-slate-500">(Optional)</span>
                </label>
                <input
                  type="number"
                  min="1900"
                  max="2026"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  placeholder="e.g. 1994 (For age tracking)"
                  className="w-full font-sans bg-slate-900/60 text-slate-100 border border-slate-700 rounded-xl px-4 py-3 placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>

              {/* Group Category */}
              <div>
                <label className="block font-sans text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Group / Clan
                </label>
                <div className="flex gap-2 items-center">
                  <Users className="w-4 h-4 text-slate-400" />
                  <select
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className="w-full font-sans bg-slate-900 text-slate-100 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all cursor-pointer"
                  >
                    <option value="">No Group</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reminders Preferences */}
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                <div className="flex items-center gap-2 mb-3">
                  <Bell className="w-4 h-4 text-primary" />
                  <span className="font-display font-semibold text-xs text-slate-200 uppercase tracking-wider">
                    Reminders & Delivery
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Days Before input */}
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs text-slate-300">Days before birthday:</span>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      value={reminderDays}
                      onChange={(e) => setReminderDays(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-20 font-sans bg-slate-900 text-center text-slate-100 border border-slate-700 rounded-lg px-2 py-1.5 focus:outline-none focus:border-primary"
                    />
                  </div>

                  {/* Push + Email Checkboxes */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={notificationEmail}
                        onChange={() => setNotificationEmail(!notificationEmail)}
                        className="rounded border-slate-700 text-primary bg-slate-900 focus:ring-0 focus:ring-offset-0 w-4 h-4"
                      />
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-sans text-xs text-slate-300">Email Alerts</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={notificationPush}
                        onChange={() => setNotificationPush(!notificationPush)}
                        className="rounded border-slate-700 text-primary bg-slate-900 focus:ring-0 focus:ring-offset-0 w-4 h-4"
                      />
                      <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-sans text-xs text-slate-300">Push Alerts</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/60">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-sans font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-gradient text-[#0F172A] font-sans font-bold text-sm px-6 py-2.5 rounded-xl hover:opacity-90 active:scale-98 transition-all shadow-md shadow-primary/10"
                >
                  {birthdayToEdit ? 'Save Changes' : 'Add Birthday'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
