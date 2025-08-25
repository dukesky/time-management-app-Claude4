import { describe, it, expect } from 'vitest';
import { 
  formatDate, 
  formatRelativeDate, 
  formatDuration, 
  getTaskUrgency,
  calculateCompletionRate,
  timeRangesOverlap 
} from '../utils';

describe('formatDate', () => {
  it('should format ISO date string', () => {
    const result = formatDate('2025-08-24T10:30:00Z');
    expect(result).toBe('Aug 24, 2025');
  });

  it('should handle custom format', () => {
    const result = formatDate('2025-08-24T10:30:00Z', 'yyyy-MM-dd');
    expect(result).toBe('2025-08-24');
  });

  it('should handle invalid date', () => {
    const result = formatDate('invalid-date');
    expect(result).toBe('Invalid date');
  });
});

describe('formatDuration', () => {
  it('should format minutes only', () => {
    expect(formatDuration(30)).toBe('30m');
    expect(formatDuration(45)).toBe('45m');
  });

  it('should format hours only', () => {
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(120)).toBe('2h');
  });

  it('should format hours and minutes', () => {
    expect(formatDuration(90)).toBe('1h 30m');
    expect(formatDuration(150)).toBe('2h 30m');
  });

  it('should handle zero', () => {
    expect(formatDuration(0)).toBe('0m');
  });
});

describe('getTaskUrgency', () => {
  // Note: These tests depend on current date, so they may need adjustment
  // For the test to pass, we'll use dates relative to when the test runs

  it('should return overdue for past dates', () => {
    const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
    const result = getTaskUrgency(pastDate);
    expect(result).toBe('overdue');
  });

  it('should return due-soon for dates within 24 hours', () => {
    const soonDate = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(); // 12 hours from now
    const result = getTaskUrgency(soonDate);
    expect(result).toBe('due-soon');
  });

  it('should return normal for dates beyond 24 hours', () => {
    const futureDate = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(); // 48 hours from now
    const result = getTaskUrgency(futureDate);
    expect(result).toBe('normal');
  });

  it('should return null for no due date', () => {
    const result = getTaskUrgency(undefined);
    expect(result).toBeNull();
  });

  it('should handle invalid date', () => {
    const result = getTaskUrgency('invalid-date');
    expect(result).toBeNull();
  });
});

describe('calculateCompletionRate', () => {
  it('should calculate correct percentage', () => {
    expect(calculateCompletionRate(8, 10)).toBe(80);
    expect(calculateCompletionRate(1, 3)).toBe(33);
  });

  it('should handle zero total', () => {
    expect(calculateCompletionRate(0, 0)).toBe(0);
  });

  it('should handle 100% completion', () => {
    expect(calculateCompletionRate(5, 5)).toBe(100);
  });
});

describe('timeRangesOverlap', () => {
  it('should detect overlap', () => {
    const start1 = '2025-08-24T10:00:00Z';
    const end1 = '2025-08-24T12:00:00Z';
    const start2 = '2025-08-24T11:00:00Z';
    const end2 = '2025-08-24T13:00:00Z';
    
    expect(timeRangesOverlap(start1, end1, start2, end2)).toBe(true);
  });

  it('should detect no overlap', () => {
    const start1 = '2025-08-24T10:00:00Z';
    const end1 = '2025-08-24T12:00:00Z';
    const start2 = '2025-08-24T13:00:00Z';
    const end2 = '2025-08-24T15:00:00Z';
    
    expect(timeRangesOverlap(start1, end1, start2, end2)).toBe(false);
  });

  it('should handle exact adjacent times', () => {
    const start1 = '2025-08-24T10:00:00Z';
    const end1 = '2025-08-24T12:00:00Z';
    const start2 = '2025-08-24T12:00:00Z';
    const end2 = '2025-08-24T14:00:00Z';
    
    expect(timeRangesOverlap(start1, end1, start2, end2)).toBe(false);
  });

  it('should handle invalid dates', () => {
    expect(timeRangesOverlap('invalid', 'invalid', 'invalid', 'invalid')).toBe(false);
  });
});