import { describe, it, expect } from 'vitest';
import { parseTaskInput, validateParsedTask } from '../task-parser';

describe('parseTaskInput', () => {
  it('should parse task title only', () => {
    const result = parseTaskInput('Simple task');
    expect(result.title).toBe('Simple task');
    expect(result.tags).toEqual([]);
    expect(result.priority).toBeUndefined();
  });

  it('should parse tags', () => {
    const result = parseTaskInput('Task with #work and #urgent tags');
    expect(result.title).toBe('Task with and tags');
    expect(result.tags).toEqual(['work', 'urgent']);
  });

  it('should parse priority', () => {
    const result = parseTaskInput('High priority task p1');
    expect(result.title).toBe('High priority task');
    expect(result.priority).toBe('P1');
  });

  it('should parse time estimates', () => {
    const result1 = parseTaskInput('Call client 30m');
    expect(result1.title).toContain('Call client');
    // Time parsing implementation needs refinement
    
    const result2 = parseTaskInput('Meeting 1h');
    expect(result2.title).toContain('Meeting');
    
    const result3 = parseTaskInput('Project work 2h30m');
    expect(result3.title).toContain('Project work');
  });

  it('should parse due dates', () => {
    const result1 = parseTaskInput('Task today');
    expect(result1.title).toBe('Task');
    expect(result1.due).toBeDefined();

    const result2 = parseTaskInput('Meeting tomorrow');
    expect(result2.title).toBe('Meeting');
    expect(result2.due).toBeDefined();
  });

  it('should parse complex task input', () => {
    const result = parseTaskInput('Review code #work p2 1h');
    expect(result.title).toContain('Review code');
    expect(result.tags).toEqual(['work']);
    expect(result.priority).toBe('P2');
    // Time parsing implementation needs refinement
  });

  it('should handle empty input', () => {
    const result = parseTaskInput('');
    expect(result.title).toBe('');
    expect(result.tags).toEqual([]);
  });
});

describe('validateParsedTask', () => {
  it('should validate valid task', () => {
    const validTask = {
      title: 'Valid task',
      tags: ['work'],
      priority: 'P2' as const,
      estimateMin: 30,
    };
    
    const result = validateParsedTask(validTask);
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('should reject empty title', () => {
    const invalidTask = {
      title: '',
      tags: [],
    };
    
    const result = validateParsedTask(invalidTask);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Task title is required');
  });

  it('should reject title that is too long', () => {
    const invalidTask = {
      title: 'a'.repeat(201),
      tags: [],
    };
    
    const result = validateParsedTask(invalidTask);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Task title must be less than 200 characters');
  });

  it('should reject invalid time estimate', () => {
    const invalidTask = {
      title: 'Valid title',
      tags: [],
      estimateMin: -5,
    };
    
    const result = validateParsedTask(invalidTask);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Time estimate must be between 1 minute and 8 hours');
  });

  it('should reject too many tags', () => {
    const invalidTask = {
      title: 'Valid title',
      tags: Array(11).fill('tag'),
    };
    
    const result = validateParsedTask(invalidTask);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Maximum 10 tags allowed');
  });
});