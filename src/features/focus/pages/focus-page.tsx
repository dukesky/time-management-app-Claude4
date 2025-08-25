import { useEffect } from 'react';
import { useFocusStore } from '@/stores/focus';
import { useSettingsStore } from '@/stores/settings';
import { Button } from '@/components/ui/button';
import { Play, Pause, Square, SkipForward } from 'lucide-react';
import { formatDuration } from '@/lib/utils';

export const FocusPage = () => {
  const { 
    currentSession,
    isActive,
    isPaused,
    timeRemaining,
    startSession,
    pauseSession,
    resumeSession,
    stopSession,
    skipSession,
    loadSessions,
  } = useFocusStore();
  
  const { settings } = useSettingsStore();

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getSessionTypeLabel = (type: 'focus' | 'break' | 'long-break') => {
    switch (type) {
      case 'focus':
        return 'Focus Session';
      case 'break':
        return 'Short Break';
      case 'long-break':
        return 'Long Break';
    }
  };

  const handleStart = () => {
    startSession('focus');
  };

  const handlePause = () => {
    if (isPaused) {
      resumeSession();
    } else {
      pauseSession();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Focus Mode</h1>
        <p className="text-muted-foreground">
          Use the Pomodoro technique to stay focused and productive
        </p>
      </div>

      {/* Timer */}
      <div className="text-center space-y-6">
        {currentSession ? (
          <div className="space-y-4">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              {getSessionTypeLabel(currentSession.type)}
            </div>
            
            <div className="text-6xl font-mono font-bold">
              {formatTime(timeRemaining)}
            </div>
            
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-1000"
                style={{
                  width: `${((currentSession.durationMin * 60 - timeRemaining) / (currentSession.durationMin * 60)) * 100}%`
                }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-6xl font-mono font-bold text-muted-foreground">
              {formatTime(settings.pomodoro.focusMin * 60)}
            </div>
            <p className="text-muted-foreground">
              Ready to start a {settings.pomodoro.focusMin}-minute focus session?
            </p>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isActive ? (
            <Button size="lg" onClick={handleStart}>
              <Play className="h-5 w-5 mr-2" />
              Start Focus
            </Button>
          ) : (
            <>
              <Button variant="outline" size="lg" onClick={handlePause}>
                {isPaused ? (
                  <>
                    <Play className="h-5 w-5 mr-2" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="h-5 w-5 mr-2" />
                    Pause
                  </>
                )}
              </Button>
              
              <Button variant="outline" size="lg" onClick={skipSession}>
                <SkipForward className="h-5 w-5 mr-2" />
                Skip
              </Button>
              
              <Button variant="destructive" size="lg" onClick={stopSession}>
                <Square className="h-5 w-5 mr-2" />
                Stop
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Settings Overview */}
      <div className="bg-muted/50 rounded-lg p-6">
        <h3 className="font-semibold mb-4">Current Settings</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="font-medium">Focus Time</div>
            <div className="text-muted-foreground">{formatDuration(settings.pomodoro.focusMin)}</div>
          </div>
          <div>
            <div className="font-medium">Short Break</div>
            <div className="text-muted-foreground">{formatDuration(settings.pomodoro.breakMin)}</div>
          </div>
          <div>
            <div className="font-medium">Long Break</div>
            <div className="text-muted-foreground">{formatDuration(settings.pomodoro.longBreakMin)}</div>
          </div>
          <div>
            <div className="font-medium">Long Break Every</div>
            <div className="text-muted-foreground">{settings.pomodoro.cyclesToLongBreak} sessions</div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-primary/5 rounded-lg p-6">
        <h3 className="font-semibold mb-4">💡 Focus Tips</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• Turn off notifications during focus sessions</li>
          <li>• Keep a notepad nearby for quick thoughts</li>
          <li>• Use breaks to stretch or walk around</li>
          <li>• Stay hydrated throughout your work sessions</li>
        </ul>
      </div>
    </div>
  );
};