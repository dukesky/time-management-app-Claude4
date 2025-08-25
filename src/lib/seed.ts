import { Task, TimeBlock, Settings } from './types';
import { StorageService } from '@/services/storage-service';

const sampleTasks: Task[] = [
  {
    id: 't1',
    title: 'Plan Q3 roadmap',
    notes: 'Review quarterly goals, analyze market trends, and outline key initiatives for Q3. Include stakeholder feedback and resource allocation.',
    project: 'Work',
    priority: 'P1',
    estimateMin: 60,
    due: '2025-08-30T17:00:00Z',
    tags: ['planning', 'strategy'],
    status: 'todo',
    createdAt: '2025-08-20T10:00:00Z',
    updatedAt: '2025-08-20T10:00:00Z',
  },
  {
    id: 't2',
    title: 'Grocery run',
    notes: 'Pick up vegetables, dairy, and pantry essentials. Check the weekly meal plan.',
    project: 'Home',
    priority: 'P3',
    estimateMin: 45,
    due: '2025-08-25T18:00:00Z',
    tags: ['errand', 'shopping'],
    status: 'todo',
    createdAt: '2025-08-20T10:05:00Z',
    updatedAt: '2025-08-20T10:05:00Z',
  },
  {
    id: 't3',
    title: 'Write proposal draft',
    notes: 'Draft the technical proposal for the new client project. Include timeline, deliverables, and cost breakdown.',
    project: 'Work',
    priority: 'P2',
    estimateMin: 90,
    due: '2025-08-26T16:00:00Z',
    tags: ['writing', 'client-work'],
    status: 'in-progress',
    createdAt: '2025-08-21T09:00:00Z',
    updatedAt: '2025-08-21T09:30:00Z',
  },
  {
    id: 't4',
    title: 'Review team pull requests',
    notes: 'Code review for the authentication module and new dashboard components.',
    project: 'Work',
    priority: 'P2',
    estimateMin: 30,
    tags: ['code-review', 'development'],
    status: 'todo',
    createdAt: '2025-08-22T14:00:00Z',
    updatedAt: '2025-08-22T14:00:00Z',
  },
  {
    id: 't5',
    title: 'Book dentist appointment',
    notes: 'Regular cleaning and checkup. Prefer afternoon slots.',
    project: 'Personal',
    priority: 'P4',
    estimateMin: 10,
    tags: ['health', 'appointment'],
    status: 'todo',
    createdAt: '2025-08-22T16:30:00Z',
    updatedAt: '2025-08-22T16:30:00Z',
  },
  {
    id: 't6',
    title: 'Prepare presentation slides',
    notes: 'Create slides for the client demo next week. Include product features, benefits, and pricing.',
    project: 'Work',
    priority: 'P1',
    estimateMin: 120,
    due: '2025-08-27T10:00:00Z',
    tags: ['presentation', 'client-work'],
    status: 'todo',
    createdAt: '2025-08-23T11:00:00Z',
    updatedAt: '2025-08-23T11:00:00Z',
  },
  {
    id: 't7',
    title: 'Update project documentation',
    notes: 'Update API documentation and user guides with recent changes.',
    project: 'Work',
    priority: 'P3',
    estimateMin: 75,
    tags: ['documentation', 'maintenance'],
    status: 'done',
    createdAt: '2025-08-19T13:00:00Z',
    updatedAt: '2025-08-21T15:45:00Z',
  },
];

const sampleTimeBlocks: TimeBlock[] = [
  {
    id: 'b1',
    taskId: 't3',
    title: 'Write proposal draft',
    start: '2025-08-24T16:00:00Z',
    end: '2025-08-24T17:30:00Z',
    color: '#2563EB',
  },
  {
    id: 'b2',
    title: 'Deep focus session',
    start: '2025-08-25T15:00:00Z',
    end: '2025-08-25T16:00:00Z',
    color: '#10B981',
  },
  {
    id: 'b3',
    taskId: 't1',
    title: 'Plan Q3 roadmap',
    start: '2025-08-26T14:00:00Z',
    end: '2025-08-26T15:00:00Z',
    color: '#EF4444',
  },
  {
    id: 'b4',
    taskId: 't6',
    title: 'Prepare presentation slides',
    start: '2025-08-26T09:00:00Z',
    end: '2025-08-26T11:00:00Z',
    color: '#EF4444',
  },
];

const defaultSettings: Settings = {
  theme: 'system',
  pomodoro: {
    focusMin: 25,
    breakMin: 5,
    longBreakMin: 15,
    cyclesToLongBreak: 4,
    autoStartNext: false,
    sound: false,
  },
  notifications: true,
  weekStartsOn: 1,
};

let isSeeded = false;

export async function seedData(): Promise<void> {
  if (isSeeded) return;

  try {
    // Check if data already exists
    const [existingTasks, existingBlocks, existingSettings] = await Promise.all([
      StorageService.getTasks(),
      StorageService.getTimeBlocks(),
      StorageService.getSettings(),
    ]);

    // Only seed if no data exists
    const shouldSeed = 
      existingTasks.length === 0 && 
      existingBlocks.length === 0 && 
      Object.keys(existingSettings).length === 0;

    if (shouldSeed) {
      console.log('🌱 Seeding initial data...');
      
      await Promise.all([
        StorageService.saveTasks(sampleTasks),
        StorageService.saveTimeBlocks(sampleTimeBlocks),
        StorageService.updateSettings(defaultSettings),
      ]);
      
      console.log('✅ Initial data seeded successfully');
    }

    isSeeded = true;
  } catch (error) {
    console.error('Failed to seed data:', error);
  }
}

// Export for manual use
export { sampleTasks, sampleTimeBlocks, defaultSettings };