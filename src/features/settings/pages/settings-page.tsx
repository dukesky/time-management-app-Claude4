import { useState } from 'react';
import { useSettingsStore } from '@/stores/settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { 
  Settings as SettingsIcon, 
  Timer, 
  Palette, 
  Bell, 
  Download, 
  Upload,
  RotateCcw,
} from 'lucide-react';

export const SettingsPage = () => {
  const { settings, updateSettings, resetSettings } = useSettingsStore();
  const { toast } = useToast();
  const [tempSettings, setTempSettings] = useState(settings);
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (section: keyof typeof settings, key: string, value: any) => {
    let newSettings;
    if (section === 'theme' || section === 'notifications' || section === 'weekStartsOn') {
      newSettings = {
        ...tempSettings,
        [section]: value,
      };
    } else {
      const sectionData = tempSettings[section as keyof typeof tempSettings];
      if (sectionData && typeof sectionData === 'object') {
        newSettings = {
          ...tempSettings,
          [section]: {
            ...sectionData,
            [key]: value,
          },
        };
      } else {
        newSettings = tempSettings;
      }
    }
    setTempSettings(newSettings);
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await updateSettings(tempSettings);
      setHasChanges(false);
      toast({
        title: 'Settings saved',
        description: 'Your preferences have been updated successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error saving settings',
        description: 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleReset = async () => {
    try {
      await resetSettings();
      setTempSettings(settings);
      setHasChanges(false);
      toast({
        title: 'Settings reset',
        description: 'All settings have been restored to defaults.',
      });
    } catch (error) {
      toast({
        title: 'Error resetting settings',
        description: 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const settingSections = [
    {
      title: 'Appearance',
      icon: Palette,
      content: (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Theme</label>
            <div className="flex gap-2">
              {['light', 'dark', 'system'].map((theme) => (
                <Button
                  key={theme}
                  variant={tempSettings.theme === theme ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleChange('theme', '', theme)}
                >
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Week Starts On</label>
            <div className="flex gap-2">
              {[
                { value: 0, label: 'Sunday' },
                { value: 1, label: 'Monday' },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={tempSettings.weekStartsOn === option.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleChange('weekStartsOn', '', option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Pomodoro Timer',
      icon: Timer,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Focus Duration (minutes)
              </label>
              <Input
                type="number"
                min="5"
                max="60"
                value={tempSettings.pomodoro.focusMin}
                onChange={(e) =>
                  handleChange('pomodoro', 'focusMin', parseInt(e.target.value) || 25)
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Short Break (minutes)
              </label>
              <Input
                type="number"
                min="1"
                max="15"
                value={tempSettings.pomodoro.breakMin}
                onChange={(e) =>
                  handleChange('pomodoro', 'breakMin', parseInt(e.target.value) || 5)
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Long Break (minutes)
              </label>
              <Input
                type="number"
                min="5"
                max="30"
                value={tempSettings.pomodoro.longBreakMin}
                onChange={(e) =>
                  handleChange('pomodoro', 'longBreakMin', parseInt(e.target.value) || 15)
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Long Break Every (cycles)
              </label>
              <Input
                type="number"
                min="2"
                max="8"
                value={tempSettings.pomodoro.cyclesToLongBreak}
                onChange={(e) =>
                  handleChange('pomodoro', 'cyclesToLongBreak', parseInt(e.target.value) || 4)
                }
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={tempSettings.pomodoro.autoStartNext}
                onChange={(e) => handleChange('pomodoro', 'autoStartNext', e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm font-medium">Auto-start next session</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={tempSettings.pomodoro.sound}
                onChange={(e) => handleChange('pomodoro', 'sound', e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm font-medium">Play sound when session ends</span>
            </label>
          </div>
        </div>
      ),
    },
    {
      title: 'Notifications',
      icon: Bell,
      content: (
        <div className="space-y-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={tempSettings.notifications}
              onChange={(e) => handleChange('notifications', '', e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-sm font-medium">Enable desktop notifications</span>
          </label>
          <p className="text-sm text-muted-foreground">
            Get notified when Pomodoro sessions complete and for task reminders.
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Customize your TimeFlow experience
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          {hasChanges && (
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          )}
        </div>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingSections.map((section) => (
          <div key={section.title} className="bg-card border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <section.icon className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">{section.title}</h2>
            </div>
            {section.content}
          </div>
        ))}
      </div>

      {/* Data Management */}
      <div className="bg-card border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <SettingsIcon className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Data Management</h2>
        </div>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Import Data
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Export your tasks, time blocks, and focus sessions as JSON. 
            Import to restore from a backup or migrate data.
          </p>
        </div>
      </div>

      {/* App Info */}
      <div className="bg-muted/50 rounded-lg p-6">
        <h3 className="font-semibold mb-2">TimeFlow</h3>
        <p className="text-sm text-muted-foreground">
          Version 1.0.0 - A modern time management application built with React and TypeScript.
        </p>
      </div>
    </div>
  );
};