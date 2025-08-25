import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { Task, CreateTaskInput, UpdateTaskInput, TaskFilter } from '@/lib/types';
import { StorageService } from '@/services/storage-service';

interface TaskState {
  tasks: Task[];
  filter: TaskFilter;
  searchQuery: string;
  selectedTaskIds: string[];
  isLoading: boolean;
  error: string | null;
}

interface TaskActions {
  // CRUD operations
  loadTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<void>;
  updateTask: (input: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  deleteTasks: (ids: string[]) => Promise<void>;
  
  // Status management
  markComplete: (id: string) => Promise<void>;
  markInProgress: (id: string) => Promise<void>;
  markTodo: (id: string) => Promise<void>;
  
  // Bulk operations
  bulkUpdateStatus: (ids: string[], status: Task['status']) => Promise<void>;
  
  // Selection
  selectTask: (id: string) => void;
  deselectTask: (id: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  
  // Filtering and search
  setFilter: (filter: TaskFilter) => void;
  setSearchQuery: (query: string) => void;
  
  // Getters
  getFilteredTasks: () => Task[];
  getTaskById: (id: string) => Task | undefined;
  getOverdueTasks: () => Task[];
  getDueSoonTasks: () => Task[];
}

type TaskStore = TaskState & TaskActions;

const initialState: TaskState = {
  tasks: [],
  filter: 'all',
  searchQuery: '',
  selectedTaskIds: [],
  isLoading: false,
  error: null,
};

export const useTaskStore = create<TaskStore>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...initialState,

        // CRUD operations
        loadTasks: async () => {
          set((state) => {
            state.isLoading = true;
            state.error = null;
          });

          try {
            const tasks = await StorageService.getTasks();
            set((state) => {
              state.tasks = tasks;
              state.isLoading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to load tasks';
              state.isLoading = false;
            });
          }
        },

        createTask: async (input: CreateTaskInput) => {
          const now = new Date().toISOString();
          const task: Task = {
            id: crypto.randomUUID(),
            title: input.title,
            notes: input.notes || '',
            project: input.project || '',
            priority: input.priority || 'P3',
            estimateMin: input.estimateMin,
            due: input.due,
            tags: input.tags || [],
            status: 'todo',
            createdAt: now,
            updatedAt: now,
          };

          try {
            await StorageService.createTask(task);
            set((state) => {
              state.tasks.push(task);
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to create task';
            });
            throw error;
          }
        },

        updateTask: async (input: UpdateTaskInput) => {
          const existingTask = get().getTaskById(input.id);
          if (!existingTask) throw new Error('Task not found');
          
          const updatedTask: Task = {
            ...existingTask,
            ...input,
            tags: input.tags?.filter((tag): tag is string => Boolean(tag)) || existingTask.tags,
            updatedAt: new Date().toISOString(),
          };

          try {
            await StorageService.updateTask(updatedTask);
            set((state) => {
              const index = state.tasks.findIndex((t: Task) => t.id === input.id);
              if (index !== -1) {
                state.tasks[index] = updatedTask;
              }
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update task';
            });
            throw error;
          }
        },

        deleteTask: async (id: string) => {
          try {
            await StorageService.deleteTask(id);
            set((state) => {
              state.tasks = state.tasks.filter((t: Task) => t.id !== id);
              state.selectedTaskIds = state.selectedTaskIds.filter((selectedId: string) => selectedId !== id);
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete task';
            });
            throw error;
          }
        },

        deleteTasks: async (ids: string[]) => {
          try {
            await Promise.all(ids.map(id => StorageService.deleteTask(id)));
            set((state) => {
              state.tasks = state.tasks.filter((t: Task) => !ids.includes(t.id));
              state.selectedTaskIds = state.selectedTaskIds.filter((selectedId: string) => !ids.includes(selectedId));
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete tasks';
            });
            throw error;
          }
        },

        // Status management
        markComplete: async (id: string) => {
          await get().updateTask({ id, status: 'done' });
        },

        markInProgress: async (id: string) => {
          await get().updateTask({ id, status: 'in-progress' });
        },

        markTodo: async (id: string) => {
          await get().updateTask({ id, status: 'todo' });
        },

        // Bulk operations
        bulkUpdateStatus: async (ids: string[], status: Task['status']) => {
          try {
            await Promise.all(
              ids.map(id => get().updateTask({ id, status }))
            );
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update tasks';
            });
            throw error;
          }
        },

        // Selection
        selectTask: (id: string) => {
          set((state) => {
            if (!state.selectedTaskIds.includes(id)) {
              state.selectedTaskIds.push(id);
            }
          });
        },

        deselectTask: (id: string) => {
          set((state) => {
            state.selectedTaskIds = state.selectedTaskIds.filter((selectedId: string) => selectedId !== id);
          });
        },

        selectAll: () => {
          set((state) => {
            state.selectedTaskIds = get().getFilteredTasks().map(t => t.id);
          });
        },

        deselectAll: () => {
          set((state) => {
            state.selectedTaskIds = [];
          });
        },

        // Filtering and search
        setFilter: (filter: TaskFilter) => {
          set((state) => {
            state.filter = filter;
            state.selectedTaskIds = []; // Clear selection when filter changes
          });
        },

        setSearchQuery: (query: string) => {
          set((state) => {
            state.searchQuery = query;
            state.selectedTaskIds = []; // Clear selection when search changes
          });
        },

        // Getters
        getFilteredTasks: () => {
          const { tasks, filter, searchQuery } = get();
          const now = new Date();

          let filtered = tasks;

          // Apply status filter
          switch (filter) {
            case 'todo':
              filtered = tasks.filter(t => t.status === 'todo');
              break;
            case 'in-progress':
              filtered = tasks.filter(t => t.status === 'in-progress');
              break;
            case 'done':
              filtered = tasks.filter(t => t.status === 'done');
              break;
            case 'overdue':
              filtered = tasks.filter(t => {
                if (!t.due || t.status === 'done') return false;
                return new Date(t.due) < now;
              });
              break;
            default:
              // 'all' - no status filtering
              break;
          }

          // Apply search filter
          if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(task => 
              task.title.toLowerCase().includes(query) ||
              task.notes?.toLowerCase().includes(query) ||
              task.project?.toLowerCase().includes(query) ||
              task.tags.some(tag => tag.toLowerCase().includes(query))
            );
          }

          return filtered;
        },

        getTaskById: (id: string) => {
          return get().tasks.find(t => t.id === id);
        },

        getOverdueTasks: () => {
          const now = new Date();
          return get().tasks.filter(task => {
            if (!task.due || task.status === 'done') return false;
            return new Date(task.due) < now;
          });
        },

        getDueSoonTasks: () => {
          const now = new Date();
          const twentyFourHoursFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
          
          return get().tasks.filter(task => {
            if (!task.due || task.status === 'done') return false;
            const dueDate = new Date(task.due);
            return dueDate >= now && dueDate <= twentyFourHoursFromNow;
          });
        },
      })),
    ),
    { name: 'task-store' },
  ),
);

// Subscribe to task changes and persist to storage
useTaskStore.subscribe(
  (state) => state.tasks,
  (tasks) => {
    // Debounce storage writes to avoid excessive I/O
    clearTimeout((window as any).taskSaveTimeout);
    (window as any).taskSaveTimeout = setTimeout(() => {
      StorageService.saveTasks(tasks);
    }, 500);
  },
);