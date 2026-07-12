import { Birthday } from './types';

// Get initials from a name (e.g. "Sarah Jenkins" -> "SJ")
export function getInitials(name: string): string {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

// Calculate days until the next occurrence of a birthday starting from a specific base date
export function getDaysUntil(month: number, day: number, baseDateStr: string = "2026-07-12"): number {
  const baseDate = new Date(baseDateStr);
  const currentYear = baseDate.getFullYear();
  
  // Try this year
  let bdayThisYear = new Date(currentYear, month - 1, day);
  
  // If birthday already passed this year (comparing year-month-day), use next year
  // Create copies with 0 hours/minutes/seconds/ms for clean comparison
  const baseClean = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const bdayClean = new Date(currentYear, month - 1, day);
  
  if (bdayClean < baseClean) {
    bdayThisYear.setFullYear(currentYear + 1);
  }
  
  const diffTime = bdayThisYear.getTime() - baseClean.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === -0 ? 0 : diffDays;
}

// Calculate age turning on the next birthday occurrence
export function getAgeTurning(birthYear: number | null, month: number, day: number, baseDateStr: string = "2026-07-12"): number | null {
  if (birthYear === null) return null;
  const baseDate = new Date(baseDateStr);
  const currentYear = baseDate.getFullYear();
  
  const baseClean = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const bdayClean = new Date(currentYear, month - 1, day);
  
  let targetYear = currentYear;
  if (bdayClean < baseClean) {
    targetYear = currentYear + 1;
  }
  
  return targetYear - birthYear;
}

// Format birth month and day (e.g., Month: 7, Day: 12 -> "Jul 12")
export function formatMonthDay(month: number, day: number): string {
  const date = new Date(2026, month - 1, day);
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

// Format full month name (e.g. 7 -> "July")
export function getMonthName(month: number): string {
  const date = new Date(2026, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long' });
}

// Sort birthdays by days until next occurrence
export function sortBirthdaysUpcoming(birthdays: Birthday[], baseDateStr: string = "2026-07-12"): Birthday[] {
  return [...birthdays].sort((a, b) => {
    const daysA = getDaysUntil(a.birth_month, a.birth_day, baseDateStr);
    const daysB = getDaysUntil(b.birth_month, b.birth_day, baseDateStr);
    return daysA - daysB;
  });
}
