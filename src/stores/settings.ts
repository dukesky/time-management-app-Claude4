import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { Settings } from '@/lib/types';
import { StorageService } from '@/services/storage-service';

interface SettingsState {
  settings: Settings;
  isLoading: boolean;
  error: string | null;
}

interface SettingsActions {
  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  toggleTheme: () => void;
  resetSettings: () => Promise<void>;
}

type SettingsStore = SettingsState & SettingsActions;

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
  weekStartsOn: 1, // Monday
};

const initialState: SettingsState = {
  settings: defaultSettings,
  isLoading: false,
  error: null,
};

export const useSettingsStore = create<SettingsStore>()(
  devtools(
    immer((set, get) => ({
      ...initialState,

      loadSettings: async () => {
        set((state) => {
          state.isLoading = true;
          state.error = null;
        });

        try {
          const settings = await StorageService.getSettings();
          set((state) => {
            state.settings = { ...defaultSettings, ...settings };
            state.isLoading = false;
          });
        } catch (error) {
          set((state) => {
            state.error = error instanceof Error ? error.message : 'Failed to load settings';
            state.isLoading = false;
          });
        }
      },

      updateSettings: async (updates: Partial<Settings>) => {
        const updatedSettings = { ...get().settings, ...updates };

        try {
          await StorageService.updateSettings(updatedSettings);
          set((state) => {
            state.settings = updatedSettings;
          });
        } catch (error) {
          set((state) => {
            state.error = error instanceof Error ? error.message : 'Failed to update settings';
          });
          throw error;
        }
      },

      toggleTheme: () => {
        const { settings } = get();
        const themeOrder: Settings['theme'][] = ['light', 'dark', 'system'];
        const currentIndex = themeOrder.indexOf(settings.theme);
        const nextTheme = themeOrder[(currentIndex + 1) % themeOrder.length];
        
        get().updateSettings({ theme: nextTheme });
      },

      resetSettings: async () => {
        try {
          await StorageService.updateSettings(defaultSettings);
          set((state) => {
            state.settings = defaultSettings;
          });
        } catch (error) {
          set((state) => {
            state.error = error instanceof Error ? error.message : 'Failed to reset settings';
          });
          throw error;
        }
      },
    })),
    { name: 'settings-store' },
  ),
);