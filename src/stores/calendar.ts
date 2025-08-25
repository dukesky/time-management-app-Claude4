import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { TimeBlock, CalendarView } from '@/lib/types';
import { StorageService } from '@/services/storage-service';
import { 
  startOfDay, 
  endOfDay, 
  startOfWeek, 
  endOfWeek, 
  isWithinInterval,
  parseISO,
  addDays,
} from 'date-fns';

interface CalendarState {
  blocks: TimeBlock[];
  currentDate: Date;
  view: CalendarView;
  selectedBlockId: string | null;
  isLoading: boolean;
  error: string | null;
  conflictingBlocks: string[];
}

interface CalendarActions {
  // CRUD operations
  loadBlocks: () => Promise<void>;
  createBlock: (block: Omit<TimeBlock, 'id'>) => Promise<void>;
  updateBlock: (id: string, updates: Partial<TimeBlock>) => Promise<void>;
  deleteBlock: (id: string) => Promise<void>;
  
  // Navigation
  setCurrentDate: (date: Date) => void;
  goToToday: () => void;
  goToPreviousDay: () => void;
  goToNextDay: () => void;
  goToPreviousWeek: () => void;
  goToNextWeek: () => void;
  
  // View management
  setView: (view: CalendarView) => void;
  selectBlock: (id: string | null) => void;
  
  // Conflict detection
  detectConflicts: () => void;
  resolveConflict: (blockId: string, newTime: { start: string; end: string }) => Promise<void>;
  
  // Getters
  getVisibleBlocks: () => TimeBlock[];
  getBlocksForDate: (date: Date) => TimeBlock[];
  getConflictingBlocks: () => TimeBlock[];
  hasConflicts: () => boolean;
}

type CalendarStore = CalendarState & CalendarActions;

const initialState: CalendarState = {
  blocks: [],
  currentDate: new Date(),
  view: 'day',
  selectedBlockId: null,
  isLoading: false,
  error: null,
  conflictingBlocks: [],
};

export const useCalendarStore = create<CalendarStore>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...initialState,

        // CRUD operations
        loadBlocks: async () => {
          set((state) => {
            state.isLoading = true;
            state.error = null;
          });

          try {
            const blocks = await StorageService.getTimeBlocks();
            set((state) => {
              state.blocks = blocks;
              state.isLoading = false;
            });
            get().detectConflicts();
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to load blocks';
              state.isLoading = false;
            });
          }
        },

        createBlock: async (blockData: Omit<TimeBlock, 'id'>) => {
          const block: TimeBlock = {
            id: crypto.randomUUID(),
            ...blockData,
          };

          try {
            await StorageService.createTimeBlock(block);
            set((state) => {
              state.blocks.push(block);
            });
            get().detectConflicts();
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to create block';
            });
            throw error;
          }
        },

        updateBlock: async (id: string, updates: Partial<TimeBlock>) => {
          const existingBlock = get().blocks.find(b => b.id === id);
          if (!existingBlock) return;

          const updatedBlock = { ...existingBlock, ...updates };

          try {
            await StorageService.updateTimeBlock(updatedBlock);
            set((state) => {
              const index = state.blocks.findIndex((b: TimeBlock) => b.id === id);
              if (index !== -1) {
                state.blocks[index] = updatedBlock;
              }
            });
            get().detectConflicts();
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update block';
            });
            throw error;
          }
        },

        deleteBlock: async (id: string) => {
          try {
            await StorageService.deleteTimeBlock(id);
            set((state) => {
              state.blocks = state.blocks.filter((b: TimeBlock) => b.id !== id);
              if (state.selectedBlockId === id) {
                state.selectedBlockId = null;
              }
            });
            get().detectConflicts();
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete block';
            });
            throw error;
          }
        },

        // Navigation
        setCurrentDate: (date: Date) => {
          set((state) => {
            state.currentDate = date;
          });
        },

        goToToday: () => {
          set((state) => {
            state.currentDate = new Date();
          });
        },

        goToPreviousDay: () => {
          set((state) => {
            state.currentDate = addDays(state.currentDate, -1);
          });
        },

        goToNextDay: () => {
          set((state) => {
            state.currentDate = addDays(state.currentDate, 1);
          });
        },

        goToPreviousWeek: () => {
          set((state) => {
            state.currentDate = addDays(state.currentDate, -7);
          });
        },

        goToNextWeek: () => {
          set((state) => {
            state.currentDate = addDays(state.currentDate, 7);
          });
        },

        // View management
        setView: (view: CalendarView) => {
          set((state) => {
            state.view = view;
          });
        },

        selectBlock: (id: string | null) => {
          set((state) => {
            state.selectedBlockId = id;
          });
        },

        // Conflict detection
        detectConflicts: () => {
          const { blocks } = get();
          const conflictingIds: string[] = [];

          for (let i = 0; i < blocks.length; i++) {
            const block1 = blocks[i];
            const start1 = parseISO(block1.start);
            const end1 = parseISO(block1.end);

            for (let j = i + 1; j < blocks.length; j++) {
              const block2 = blocks[j];
              const start2 = parseISO(block2.start);
              const end2 = parseISO(block2.end);

              // Check for overlap
              if (
                (start1 < end2 && end1 > start2) || // block1 overlaps with block2
                (start2 < end1 && end2 > start1)    // block2 overlaps with block1
              ) {
                if (!conflictingIds.includes(block1.id)) {
                  conflictingIds.push(block1.id);
                }
                if (!conflictingIds.includes(block2.id)) {
                  conflictingIds.push(block2.id);
                }
              }
            }
          }

          set((state) => {
            state.conflictingBlocks = conflictingIds;
          });
        },

        resolveConflict: async (blockId: string, newTime: { start: string; end: string }) => {
          await get().updateBlock(blockId, newTime);
        },

        // Getters
        getVisibleBlocks: () => {
          const { blocks, currentDate, view } = get();
          
          let startDate: Date;
          let endDate: Date;

          if (view === 'day') {
            startDate = startOfDay(currentDate);
            endDate = endOfDay(currentDate);
          } else {
            startDate = startOfWeek(currentDate);
            endDate = endOfWeek(currentDate);
          }

          return blocks.filter(block => {
            const blockStart = parseISO(block.start);
            const blockEnd = parseISO(block.end);
            
            return (
              isWithinInterval(blockStart, { start: startDate, end: endDate }) ||
              isWithinInterval(blockEnd, { start: startDate, end: endDate }) ||
              (blockStart < startDate && blockEnd > endDate)
            );
          });
        },

        getBlocksForDate: (date: Date) => {
          const { blocks } = get();
          const startOfTargetDay = startOfDay(date);
          const endOfTargetDay = endOfDay(date);

          return blocks.filter(block => {
            const blockStart = parseISO(block.start);
            const blockEnd = parseISO(block.end);
            
            return (
              isWithinInterval(blockStart, { start: startOfTargetDay, end: endOfTargetDay }) ||
              isWithinInterval(blockEnd, { start: startOfTargetDay, end: endOfTargetDay }) ||
              (blockStart < startOfTargetDay && blockEnd > endOfTargetDay)
            );
          });
        },

        getConflictingBlocks: () => {
          const { blocks, conflictingBlocks } = get();
          return blocks.filter(block => conflictingBlocks.includes(block.id));
        },

        hasConflicts: () => {
          return get().conflictingBlocks.length > 0;
        },
      })),
    ),
    { name: 'calendar-store' },
  ),
);

// Subscribe to block changes and persist to storage
useCalendarStore.subscribe(
  (state) => state.blocks,
  (blocks) => {
    clearTimeout((window as any).blockSaveTimeout);
    (window as any).blockSaveTimeout = setTimeout(() => {
      StorageService.saveTimeBlocks(blocks);
    }, 500);
  },
);