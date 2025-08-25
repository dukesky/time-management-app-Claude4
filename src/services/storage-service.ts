import localforage from 'localforage';
import { Task, TimeBlock, FocusSession, Settings } from '@/lib/types';

// Configure localforage
localforage.config({
  name: 'TimeFlow',
  storeName: 'timeflow_data',
  version: 1.0,
  description: 'Time management app data storage',
});

interface StorageAdapter {
  // Tasks
  getTasks: () => Promise<Task[]>;
  saveTasks: (tasks: Task[]) => Promise<void>;
  createTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Time Blocks
  getTimeBlocks: () => Promise<TimeBlock[]>;
  saveTimeBlocks: (blocks: TimeBlock[]) => Promise<void>;
  createTimeBlock: (block: TimeBlock) => Promise<void>;
  updateTimeBlock: (block: TimeBlock) => Promise<void>;
  deleteTimeBlock: (id: string) => Promise<void>;

  // Focus Sessions
  getFocusSessions: () => Promise<FocusSession[]>;
  saveFocusSessions: (sessions: FocusSession[]) => Promise<void>;
  createFocusSession: (session: FocusSession) => Promise<void>;
  updateFocusSession: (session: FocusSession) => Promise<void>;
  deleteFocusSession: (id: string) => Promise<void>;

  // Settings
  getSettings: () => Promise<Partial<Settings>>;
  updateSettings: (settings: Settings) => Promise<void>;

  // Bulk operations
  exportData: () => Promise<{
    tasks: Task[];
    blocks: TimeBlock[];
    sessions: FocusSession[];
    settings: Settings;
  }>;
  importData: (data: {
    tasks?: Task[];
    blocks?: TimeBlock[];
    sessions?: FocusSession[];
    settings?: Settings;
  }) => Promise<void>;
  clearAllData: () => Promise<void>;
}

class LocalStorageAdapter implements StorageAdapter {
  private readonly TASKS_KEY = 'tasks';
  private readonly BLOCKS_KEY = 'timeBlocks';
  private readonly SESSIONS_KEY = 'focusSessions';
  private readonly SETTINGS_KEY = 'settings';

  // Tasks
  async getTasks(): Promise<Task[]> {
    try {
      const tasks = await localforage.getItem<Task[]>(this.TASKS_KEY);
      return tasks || [];
    } catch (error) {
      console.error('Failed to get tasks from storage:', error);
      return [];
    }
  }

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await localforage.setItem(this.TASKS_KEY, tasks);
    } catch (error) {
      console.error('Failed to save tasks to storage:', error);
      throw new Error('Failed to save tasks');
    }
  }

  async createTask(task: Task): Promise<void> {
    const tasks = await this.getTasks();
    tasks.push(task);
    await this.saveTasks(tasks);
  }

  async updateTask(updatedTask: Task): Promise<void> {
    const tasks = await this.getTasks();
    const index = tasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
      tasks[index] = updatedTask;
      await this.saveTasks(tasks);
    } else {
      throw new Error('Task not found');
    }
  }

  async deleteTask(id: string): Promise<void> {
    const tasks = await this.getTasks();
    const filteredTasks = tasks.filter(t => t.id !== id);
    await this.saveTasks(filteredTasks);
  }

  // Time Blocks
  async getTimeBlocks(): Promise<TimeBlock[]> {
    try {
      const blocks = await localforage.getItem<TimeBlock[]>(this.BLOCKS_KEY);
      return blocks || [];
    } catch (error) {
      console.error('Failed to get time blocks from storage:', error);
      return [];
    }
  }

  async saveTimeBlocks(blocks: TimeBlock[]): Promise<void> {
    try {
      await localforage.setItem(this.BLOCKS_KEY, blocks);
    } catch (error) {
      console.error('Failed to save time blocks to storage:', error);
      throw new Error('Failed to save time blocks');
    }
  }

  async createTimeBlock(block: TimeBlock): Promise<void> {
    const blocks = await this.getTimeBlocks();
    blocks.push(block);
    await this.saveTimeBlocks(blocks);
  }

  async updateTimeBlock(updatedBlock: TimeBlock): Promise<void> {
    const blocks = await this.getTimeBlocks();
    const index = blocks.findIndex(b => b.id === updatedBlock.id);
    if (index !== -1) {
      blocks[index] = updatedBlock;
      await this.saveTimeBlocks(blocks);
    } else {
      throw new Error('Time block not found');
    }
  }

  async deleteTimeBlock(id: string): Promise<void> {
    const blocks = await this.getTimeBlocks();
    const filteredBlocks = blocks.filter(b => b.id !== id);
    await this.saveTimeBlocks(filteredBlocks);
  }

  // Focus Sessions
  async getFocusSessions(): Promise<FocusSession[]> {
    try {
      const sessions = await localforage.getItem<FocusSession[]>(this.SESSIONS_KEY);
      return sessions || [];
    } catch (error) {
      console.error('Failed to get focus sessions from storage:', error);
      return [];
    }
  }

  async saveFocusSessions(sessions: FocusSession[]): Promise<void> {
    try {
      await localforage.setItem(this.SESSIONS_KEY, sessions);
    } catch (error) {
      console.error('Failed to save focus sessions to storage:', error);
      throw new Error('Failed to save focus sessions');
    }
  }

  async createFocusSession(session: FocusSession): Promise<void> {
    const sessions = await this.getFocusSessions();
    sessions.push(session);
    await this.saveFocusSessions(sessions);
  }

  async updateFocusSession(updatedSession: FocusSession): Promise<void> {
    const sessions = await this.getFocusSessions();
    const index = sessions.findIndex(s => s.id === updatedSession.id);
    if (index !== -1) {
      sessions[index] = updatedSession;
      await this.saveFocusSessions(sessions);
    } else {
      throw new Error('Focus session not found');
    }
  }

  async deleteFocusSession(id: string): Promise<void> {
    const sessions = await this.getFocusSessions();
    const filteredSessions = sessions.filter(s => s.id !== id);
    await this.saveFocusSessions(filteredSessions);
  }

  // Settings
  async getSettings(): Promise<Partial<Settings>> {
    try {
      const settings = await localforage.getItem<Settings>(this.SETTINGS_KEY);
      return settings || {};
    } catch (error) {
      console.error('Failed to get settings from storage:', error);
      return {};
    }
  }

  async updateSettings(settings: Settings): Promise<void> {
    try {
      await localforage.setItem(this.SETTINGS_KEY, settings);
    } catch (error) {
      console.error('Failed to save settings to storage:', error);
      throw new Error('Failed to save settings');
    }
  }

  // Bulk operations
  async exportData() {
    const [tasks, blocks, sessions, settings] = await Promise.all([
      this.getTasks(),
      this.getTimeBlocks(),
      this.getFocusSessions(),
      this.getSettings(),
    ]);

    return {
      tasks,
      blocks,
      sessions,
      settings: settings as Settings,
    };
  }

  async importData(data: {
    tasks?: Task[];
    blocks?: TimeBlock[];
    sessions?: FocusSession[];
    settings?: Settings;
  }): Promise<void> {
    const promises: Promise<void>[] = [];

    if (data.tasks) {
      promises.push(this.saveTasks(data.tasks));
    }
    if (data.blocks) {
      promises.push(this.saveTimeBlocks(data.blocks));
    }
    if (data.sessions) {
      promises.push(this.saveFocusSessions(data.sessions));
    }
    if (data.settings) {
      promises.push(this.updateSettings(data.settings));
    }

    await Promise.all(promises);
  }

  async clearAllData(): Promise<void> {
    await Promise.all([
      localforage.removeItem(this.TASKS_KEY),
      localforage.removeItem(this.BLOCKS_KEY),
      localforage.removeItem(this.SESSIONS_KEY),
      localforage.removeItem(this.SETTINGS_KEY),
    ]);
  }
}

// Export the singleton instance
export const StorageService: StorageAdapter = new LocalStorageAdapter();

// Future: Could easily swap to API adapter
// export const StorageService: StorageAdapter = new ApiStorageAdapter();