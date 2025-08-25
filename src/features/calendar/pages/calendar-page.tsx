import { useEffect } from 'react';
import { useCalendarStore } from '@/stores/calendar';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { format } from 'date-fns';

export const CalendarPage = () => {
  const { 
    blocks, 
    currentDate, 
    view, 
    isLoading, 
    error,
    loadBlocks,
    setView,
    goToPreviousDay,
    goToNextDay,
    goToToday,
    getVisibleBlocks
  } = useCalendarStore();

  const visibleBlocks = getVisibleBlocks();

  useEffect(() => {
    loadBlocks();
  }, [loadBlocks]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96 text-destructive">
        Error loading calendar: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Calendar</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToPreviousDay}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={goToNextDay}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex border rounded-md">
            <Button
              variant={view === 'day' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('day')}
              className="rounded-r-none"
            >
              Day
            </Button>
            <Button
              variant={view === 'week' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('week')}
              className="rounded-l-none"
            >
              Week
            </Button>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Block
          </Button>
        </div>
      </div>

      {/* Current Date */}
      <div className="text-center">
        <h2 className="text-xl font-medium">
          {format(currentDate, 'EEEE, MMMM d, yyyy')}
        </h2>
      </div>

      {/* Time Blocks */}
      <div className="space-y-4">
        {visibleBlocks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No time blocks scheduled</p>
            <p className="text-sm text-muted-foreground mt-2">
              Drag tasks from your task list or create new time blocks
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {visibleBlocks.map((block) => (
              <div 
                key={block.id}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                style={{ borderLeftColor: block.color, borderLeftWidth: '4px' }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{block.title}</h3>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(block.start), 'h:mm a')} - {format(new Date(block.end), 'h:mm a')}
                  </div>
                </div>
                {block.taskId && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Linked to task
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};