import { clsx, type ClassValue } from 'clsx';
import { 
  format, 
  isToday, 
  isTomorrow, 
  isYesterday, 
  differenceInDays,
  parseISO,
  isValid,
  startOfDay,
  endOfDay,
} from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Format a date string or Date object into a human-readable format
 */
export function formatDate(date: string | Date, formatStr = 'MMM d, yyyy'): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';
    return format(dateObj, formatStr);
  } catch {
    return 'Invalid date';
  }
}

/**
 * Format a date with relative labels (Today, Tomorrow, Yesterday)
 */
export function formatRelativeDate(date: string | Date): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';

    if (isToday(dateObj)) return 'Today';
    if (isTomorrow(dateObj)) return 'Tomorrow';
    if (isYesterday(dateObj)) return 'Yesterday';
    
    const daysDiff = differenceInDays(dateObj, new Date());
    if (daysDiff > 0 && daysDiff <= 7) {
      return format(dateObj, 'EEEE'); // Day of week
    }
    
    return format(dateObj, 'MMM d');
  } catch {
    return 'Invalid date';
  }
}

/**
 * Format time from ISO string
 */
export function formatTime(date: string | Date, formatStr = 'h:mm a'): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid time';
    return format(dateObj, formatStr);
  } catch {
    return 'Invalid time';
  }
}

/**
 * Format duration in minutes to human readable format
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Get urgency level for a due date
 */
export function getTaskUrgency(due?: string): 'overdue' | 'due-soon' | 'normal' | null {
  if (!due) return null;

  try {
    const dueDate = parseISO(due);
    if (!isValid(dueDate)) return null;

    const now = new Date();
    const diffInHours = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 0) return 'overdue';
    if (diffInHours <= 24) return 'due-soon';
    return 'normal';
  } catch {
    return null;
  }
}

/**
 * Get priority color class
 */
export function getPriorityColor(priority: 'P1' | 'P2' | 'P3' | 'P4'): string {
  const colors = {
    P1: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300',
    P2: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300',
    P3: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300',
    P4: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300',
  };
  return colors[priority];
}

/**
 * Get status color class
 */
export function getStatusColor(status: 'todo' | 'in-progress' | 'done'): string {
  const colors = {
    todo: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    'in-progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
    done: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300',
  };
  return colors[status];
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Generate a random color for projects/blocks
 */
export function generateRandomColor(): string {
  const colors = [
    '#2563EB', // blue
    '#DC2626', // red
    '#059669', // green
    '#D97706', // orange
    '#7C3AED', // purple
    '#DB2777', // pink
    '#0891B2', // cyan
    '#65A30D', // lime
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Check if a time range overlaps with another
 */
export function timeRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  try {
    const s1 = parseISO(start1);
    const e1 = parseISO(end1);
    const s2 = parseISO(start2);
    const e2 = parseISO(end2);

    return s1 < e2 && s2 < e1;
  } catch {
    return false;
  }
}

/**
 * Calculate completion percentage
 */
export function calculateCompletionRate(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

/**
 * Format keyboard shortcut for display
 */
export function formatShortcut(shortcut: string): string {
  if (typeof window === 'undefined') return shortcut;
  
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  return shortcut.replace('Cmd', isMac ? '⌘' : 'Ctrl');
}

/**
 * Get contrast color for background
 */
export function getContrastColor(backgroundColor: string): 'light' | 'dark' {
  // Simple contrast calculation
  const hex = backgroundColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? 'dark' : 'light';
}

/**
 * Sanitize input for search/filtering
 */
export function sanitizeSearchQuery(query: string): string {
  return query.trim().toLowerCase().replace(/[^\w\s-]/g, '');
}

/**
 * Check if user prefers reduced motion
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}