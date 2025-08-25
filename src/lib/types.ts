export interface Task {
  id: string;
  title: string;
  notes?: string;
  project?: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  estimateMin?: number;
  due?: string; // ISO string
  tags: string[];
  status: 'todo' | 'in-progress' | 'done';
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TimeBlock {
  id: string;
  taskId?: string; // if linked to a task
  title: string; // if free-form focus session
  start: string; // ISO string
  end: string; // ISO string
  color?: string; // for visual distinction
}

export interface FocusSession {
  id: string;
  startedAt: string; // ISO string
  durationMin: number;
  type: 'focus' | 'break' | 'long-break';
  taskId?: string;
  completed: boolean;
}

export interface PomodoroSettings {
  focusMin: number;
  breakMin: number;
  longBreakMin: number;
  cyclesToLongBreak: number;
  autoStartNext: boolean;
  sound: boolean;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  pomodoro: PomodoroSettings;
  notifications: boolean;
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
}

export interface Project {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export type Priority = Task['priority'];
export type TaskStatus = Task['status'];
export type Theme = Settings['theme'];

// View types
export type CalendarView = 'day' | 'week';
export type TaskFilter = 'all' | 'todo' | 'in-progress' | 'done' | 'overdue';

// Analytics types
export interface TaskAnalytics {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalPlannedMin: number;
  totalActualMin: number;
  avgTaskDurationMin: number;
  tasksByPriority: Record<Priority, number>;
  tasksByStatus: Record<TaskStatus, number>;
  tasksByProject: Record<string, number>;
  tasksByTag: Record<string, number>;
}

export interface FocusAnalytics {
  totalSessions: number;
  totalFocusMin: number;
  avgSessionDurationMin: number;
  completedSessions: number;
  sessionsByType: Record<FocusSession['type'], number>;
}

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export interface CreateTaskInput {
  title: string;
  notes?: string;
  project?: string;
  priority?: Priority;
  estimateMin?: number;
  due?: string;
  tags?: string[];
}

export interface UpdateTaskInput extends DeepPartial<Omit<Task, 'id' | 'createdAt'>> {
  id: string;
}

// Quick add parser types
export interface ParsedTaskInput {
  title: string;
  tags: string[];
  priority?: Priority;
  estimateMin?: number;
  due?: string;
  project?: string;
}