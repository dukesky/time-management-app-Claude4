import { ParsedTaskInput, Priority } from './types';
import { addDays, addWeeks, setHours, setMinutes, startOfTomorrow, parseISO, isValid } from 'date-fns';

/**
 * Parse natural language task input into structured data
 * 
 * Examples:
 * - "Pay bills #home due: Fri 5pm p2 30m"
 * - "Review code #work p1 1h tomorrow"
 * - "Grocery shopping #personal p3 45m today 6pm"
 */
export function parseTaskInput(input: string): ParsedTaskInput {
  const result: ParsedTaskInput = {
    title: '',
    tags: [],
  };

  let workingText = input.trim();

  // Extract tags (#tagname)
  const tagMatches = workingText.match(/#(\w+)/g);
  if (tagMatches) {
    result.tags = tagMatches.map(tag => tag.substring(1)); // Remove #
    workingText = workingText.replace(/#\w+/g, '').trim();
  }

  // Extract priority (p1, p2, p3, p4)
  const priorityMatch = workingText.match(/\b(p[1-4])\b/i);
  if (priorityMatch) {
    result.priority = priorityMatch[1].toUpperCase() as Priority;
    workingText = workingText.replace(/\b(p[1-4])\b/i, '').trim();
  }

  // Extract time estimates (30m, 1h, 2h30m, 90m)
  const timeEstimateMatch = workingText.match(/\b(?:(\d+)h\s*)?(?:(\d+)m)?\b/i);
  if (timeEstimateMatch) {
    const hours = parseInt(timeEstimateMatch[1] || '0', 10);
    const minutes = parseInt(timeEstimateMatch[2] || '0', 10);
    
    if (hours > 0 || minutes > 0) {
      result.estimateMin = hours * 60 + minutes;
      workingText = workingText.replace(/\b(?:(\d+)h\s*)?(?:(\d+)m)?\b/i, '').trim();
    }
  }

  // Extract due dates and times
  const dueDate = parseDueDate(workingText);
  if (dueDate) {
    result.due = dueDate.date;
    workingText = workingText.replace(dueDate.matchedText, '').trim();
  }

  // Clean up the remaining text as the title
  result.title = workingText
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/^(due:|by:)\s*/i, '') // Remove leftover due prefixes
    .trim();

  return result;
}

interface DueDateResult {
  date: string;
  matchedText: string;
}

function parseDueDate(text: string): DueDateResult | null {
  const now = new Date();
  
  // Patterns to match
  const patterns = [
    // "due: today 5pm", "by: tomorrow 3:30pm"
    {
      regex: /\b(?:due|by):\s*(today|tomorrow|yesterday)\s*(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i,
      handler: (match: RegExpMatchArray) => {
        const dayText = match[1].toLowerCase();
        const hour = parseInt(match[2], 10);
        const minute = parseInt(match[3] || '0', 10);
        const ampm = match[4]?.toLowerCase();

        let targetDate: Date;
        switch (dayText) {
          case 'today':
            targetDate = new Date(now);
            break;
          case 'tomorrow':
            targetDate = startOfTomorrow();
            break;
          case 'yesterday':
            targetDate = addDays(now, -1);
            break;
          default:
            return null;
        }

        // Handle time
        let finalHour = hour;
        if (ampm === 'pm' && hour !== 12) {
          finalHour = hour + 12;
        } else if (ampm === 'am' && hour === 12) {
          finalHour = 0;
        }

        targetDate = setHours(setMinutes(targetDate, minute), finalHour);
        return targetDate.toISOString();
      }
    },
    
    // "today", "tomorrow", "yesterday" (without time)
    {
      regex: /\b(today|tomorrow|yesterday)\b/i,
      handler: (match: RegExpMatchArray) => {
        const dayText = match[1].toLowerCase();
        let targetDate: Date;
        
        switch (dayText) {
          case 'today':
            targetDate = new Date(now);
            break;
          case 'tomorrow':
            targetDate = startOfTomorrow();
            break;
          case 'yesterday':
            targetDate = addDays(now, -1);
            break;
          default:
            return null;
        }

        // Set to end of day if no time specified
        return setHours(setMinutes(targetDate, 59), 23).toISOString();
      }
    },

    // Day names: "friday", "next monday", "this thursday"
    {
      regex: /\b(?:(next|this)\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s*(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?)?\b/i,
      handler: (match: RegExpMatchArray) => {
        const modifier = match[1]?.toLowerCase();
        const dayName = match[2].toLowerCase();
        const hour = match[3] ? parseInt(match[3], 10) : null;
        const minute = parseInt(match[4] || '0', 10);
        const ampm = match[5]?.toLowerCase();

        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const targetDayIndex = days.indexOf(dayName);
        const currentDayIndex = now.getDay();

        let daysToAdd = targetDayIndex - currentDayIndex;
        
        if (modifier === 'next' || (daysToAdd <= 0 && !modifier)) {
          daysToAdd += 7;
        }

        let targetDate = addDays(now, daysToAdd);

        if (hour !== null) {
          let finalHour = hour;
          if (ampm === 'pm' && hour !== 12) {
            finalHour = hour + 12;
          } else if (ampm === 'am' && hour === 12) {
            finalHour = 0;
          }
          targetDate = setHours(setMinutes(targetDate, minute), finalHour);
        } else {
          // Set to end of day if no time specified
          targetDate = setHours(setMinutes(targetDate, 59), 23);
        }

        return targetDate.toISOString();
      }
    },

    // Relative days: "in 3 days", "in 1 week"
    {
      regex: /\bin\s+(\d+)\s+(days?|weeks?)\b/i,
      handler: (match: RegExpMatchArray) => {
        const amount = parseInt(match[1], 10);
        const unit = match[2].toLowerCase();
        
        let targetDate: Date;
        if (unit.startsWith('day')) {
          targetDate = addDays(now, amount);
        } else if (unit.startsWith('week')) {
          targetDate = addWeeks(now, amount);
        } else {
          return null;
        }

        // Set to end of day
        return setHours(setMinutes(targetDate, 59), 23).toISOString();
      }
    },

    // Specific dates: "2025-08-30", "08/30/2025", "Aug 30"
    {
      regex: /\b(\d{4}-\d{1,2}-\d{1,2})\b/,
      handler: (match: RegExpMatchArray) => {
        try {
          const date = parseISO(match[1]);
          if (isValid(date)) {
            return setHours(setMinutes(date, 59), 23).toISOString();
          }
        } catch {
          // Invalid date
        }
        return null;
      }
    },
  ];

  // Try each pattern
  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) {
      const date = pattern.handler(match);
      if (date) {
        return {
          date,
          matchedText: match[0],
        };
      }
    }
  }

  return null;
}

/**
 * Validate parsed task input
 */
export function validateParsedTask(parsed: ParsedTaskInput): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!parsed.title || parsed.title.trim().length === 0) {
    errors.push('Task title is required');
  }

  if (parsed.title && parsed.title.length > 200) {
    errors.push('Task title must be less than 200 characters');
  }

  if (parsed.estimateMin && (parsed.estimateMin <= 0 || parsed.estimateMin > 8 * 60)) {
    errors.push('Time estimate must be between 1 minute and 8 hours');
  }

  if (parsed.due) {
    try {
      const dueDate = parseISO(parsed.due);
      if (!isValid(dueDate)) {
        errors.push('Invalid due date format');
      }
    } catch {
      errors.push('Invalid due date format');
    }
  }

  if (parsed.tags && parsed.tags.length > 10) {
    errors.push('Maximum 10 tags allowed');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get parsing suggestions based on input
 */
export function getParsingHelp(): string[] {
  return [
    'Use #tag to add tags (e.g., #work, #home)',
    'Set priority with p1, p2, p3, or p4 (p1 = highest)',
    'Add time estimates: 30m, 1h, 2h30m',
    'Set due dates: today, tomorrow, friday, next monday',
    'Add times: today 5pm, tomorrow 9:30am',
    'Example: "Review code #work p2 1h tomorrow 2pm"',
  ];
}