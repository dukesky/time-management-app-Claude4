import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { FocusSession } from '@/lib/types';
import { StorageService } from '@/services/storage-service';
import { useSettingsStore } from './settings';

interface FocusState {
  sessions: FocusSession[];
  currentSession: FocusSession | null;
  isActive: boolean;
  isPaused: boolean;
  timeRemaining: number; // seconds
  currentCycle: number;
  isLoading: boolean;
  error: string | null;
}

interface FocusActions {
  // Session management
  loadSessions: () => Promise<void>;
  startSession: (type: FocusSession['type'], taskId?: string) => Promise<void>;
  pauseSession: () => void;
  resumeSession: () => void;
  completeSession: () => Promise<void>;
  skipSession: () => Promise<void>;
  stopSession: () => Promise<void>;
  
  // Timer management
  tick: () => void;
  
  // Getters
  getSessionsForDate: (date: Date) => FocusSession[];
  getTotalFocusTime: (startDate?: Date, endDate?: Date) => number;
  getSessionStats: () => {
    total: number;
    completed: number;
    totalTimeMin: number;
    avgSessionMin: number;
  };
}

type FocusStore = FocusState & FocusActions;

const initialState: FocusState = {
  sessions: [],
  currentSession: null,
  isActive: false,
  isPaused: false,
  timeRemaining: 0,
  currentCycle: 1,
  isLoading: false,
  error: null,
};

export const useFocusStore = create<FocusStore>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...initialState,

        loadSessions: async () => {
          set((state) => {
            state.isLoading = true;
            state.error = null;
          });

          try {
            const sessions = await StorageService.getFocusSessions();
            set((state) => {
              state.sessions = sessions;
              state.isLoading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to load sessions';
              state.isLoading = false;
            });
          }
        },

        startSession: async (type: FocusSession['type'], taskId?: string) => {
          const settings = useSettingsStore.getState().settings.pomodoro;
          
          let durationMin: number;
          switch (type) {
            case 'focus':
              durationMin = settings.focusMin;
              break;
            case 'break':
              durationMin = settings.breakMin;
              break;
            case 'long-break':
              durationMin = settings.longBreakMin;
              break;
          }

          const session: FocusSession = {
            id: crypto.randomUUID(),
            startedAt: new Date().toISOString(),
            durationMin,
            type,
            taskId,
            completed: false,
          };

          try {
            await StorageService.createFocusSession(session);
            set((state) => {
              state.currentSession = session;
              state.isActive = true;
              state.isPaused = false;
              state.timeRemaining = durationMin * 60; // convert to seconds
              state.sessions.push(session);
            });

            // Request notification permission if not already granted
            if ('Notification' in window && Notification.permission === 'default') {
              await Notification.requestPermission();
            }
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to start session';
            });
            throw error;
          }
        },

        pauseSession: () => {
          set((state) => {
            if (state.isActive && !state.isPaused) {
              state.isPaused = true;
            }
          });
        },

        resumeSession: () => {
          set((state) => {
            if (state.isActive && state.isPaused) {
              state.isPaused = false;
            }
          });
        },

        completeSession: async () => {
          const { currentSession } = get();
          if (!currentSession) return;

          const completedSession = {
            ...currentSession,
            completed: true,
          };

          try {
            await StorageService.updateFocusSession(completedSession);
            
            set((state) => {
              const index = state.sessions.findIndex((s: FocusSession) => s.id === currentSession.id);
              if (index !== -1) {
                state.sessions[index] = completedSession;
              }
              
              state.currentSession = null;
              state.isActive = false;
              state.isPaused = false;
              state.timeRemaining = 0;

              // Update cycle counter for focus sessions
              if (currentSession.type === 'focus') {
                state.currentCycle++;
              }
            });

            // Show notification if permission granted
            if ('Notification' in window && Notification.permission === 'granted') {
              const settings = useSettingsStore.getState().settings.pomodoro;
              if (settings.sound) {
                // Could add sound here if needed
              }

              new Notification(`${currentSession.type === 'focus' ? 'Focus' : 'Break'} session completed!`, {
                body: currentSession.type === 'focus' 
                  ? 'Time for a break!' 
                  : 'Ready for another focus session?',
                icon: '/favicon.ico',
              });
            }

            // Auto-start next session if enabled
            const settings = useSettingsStore.getState().settings.pomodoro;
            if (settings.autoStartNext) {
              const { currentCycle } = get();
              let nextType: FocusSession['type'];

              if (currentSession.type === 'focus') {
                nextType = currentCycle % settings.cyclesToLongBreak === 0 ? 'long-break' : 'break';
              } else {
                nextType = 'focus';
              }

              // Small delay before auto-starting
              setTimeout(() => {
                get().startSession(nextType, currentSession.taskId);
              }, 1000);
            }
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to complete session';
            });
            throw error;
          }
        },

        skipSession: async () => {
          const { currentSession } = get();
          if (!currentSession) return;

          try {
            // Don't mark as completed, but still save the session
            await get().stopSession();
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to skip session';
            });
            throw error;
          }
        },

        stopSession: async () => {
          set((state) => {
            state.currentSession = null;
            state.isActive = false;
            state.isPaused = false;
            state.timeRemaining = 0;
          });
        },

        tick: () => {
          set((state) => {
            if (state.isActive && !state.isPaused && state.timeRemaining > 0) {
              state.timeRemaining -= 1;
              
              // Auto-complete when time reaches 0
              if (state.timeRemaining === 0) {
                // Complete will be called from the timer interval
              }
            }
          });
        },

        getSessionsForDate: (date: Date) => {
          const { sessions } = get();
          const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
          const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);

          return sessions.filter(session => {
            const sessionDate = new Date(session.startedAt);
            return sessionDate >= startOfDay && sessionDate <= endOfDay;
          });
        },

        getTotalFocusTime: (startDate?: Date, endDate?: Date) => {
          const { sessions } = get();
          let filteredSessions = sessions;

          if (startDate || endDate) {
            filteredSessions = sessions.filter(session => {
              const sessionDate = new Date(session.startedAt);
              
              if (startDate && sessionDate < startDate) return false;
              if (endDate && sessionDate > endDate) return false;
              
              return true;
            });
          }

          return filteredSessions
            .filter(session => session.type === 'focus' && session.completed)
            .reduce((total, session) => total + session.durationMin, 0);
        },

        getSessionStats: () => {
          const { sessions } = get();
          const completed = sessions.filter(s => s.completed);
          const totalTimeMin = completed.reduce((sum, s) => sum + s.durationMin, 0);
          
          return {
            total: sessions.length,
            completed: completed.length,
            totalTimeMin,
            avgSessionMin: completed.length > 0 ? Math.round(totalTimeMin / completed.length) : 0,
          };
        },
      })),
    ),
    { name: 'focus-store' },
  ),
);

// Timer interval management
let timerInterval: NodeJS.Timeout | null = null;

// Subscribe to timer state changes
useFocusStore.subscribe(
  (state) => ({ isActive: state.isActive, isPaused: state.isPaused }),
  ({ isActive, isPaused }) => {
    if (isActive && !isPaused) {
      // Start timer
      if (!timerInterval) {
        timerInterval = setInterval(() => {
          const store = useFocusStore.getState();
          store.tick();
          
          // Auto-complete when time reaches 0
          if (store.timeRemaining === 0 && store.currentSession) {
            store.completeSession();
          }
        }, 1000);
      }
    } else {
      // Stop timer
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    }
  },
);

// Subscribe to session changes and persist to storage
useFocusStore.subscribe(
  (state) => state.sessions,
  (sessions) => {
    clearTimeout((window as any).sessionSaveTimeout);
    (window as any).sessionSaveTimeout = setTimeout(() => {
      StorageService.saveFocusSessions(sessions);
    }, 500);
  },
);