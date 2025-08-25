import { useEffect, useMemo } from 'react';
import { useTaskStore } from '@/stores/tasks';
import { useFocusStore } from '@/stores/focus';
import { Button } from '@/components/ui/button';
import { Calendar, Download, TrendingUp, Clock, CheckCircle2, Target } from 'lucide-react';
import { formatDuration, calculateCompletionRate } from '@/lib/utils';

export const AnalyticsPage = () => {
  const { tasks, loadTasks } = useTaskStore();
  const { sessions, loadSessions } = useFocusStore();

  useEffect(() => {
    loadTasks();
    loadSessions();
  }, [loadTasks, loadSessions]);

  const analytics = useMemo(() => {
    const completedTasks = tasks.filter(t => t.status === 'done');
    const totalTasks = tasks.length;
    const completionRate = calculateCompletionRate(completedTasks.length, totalTasks);
    
    const totalPlannedMin = tasks.reduce((sum, task) => sum + (task.estimateMin || 0), 0);
    const completedSessions = sessions.filter(s => s.completed);
    const totalFocusMin = completedSessions
      .filter(s => s.type === 'focus')
      .reduce((sum, s) => sum + s.durationMin, 0);

    const tasksByPriority = tasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const tasksByStatus = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalTasks,
      completedTasks: completedTasks.length,
      completionRate,
      totalPlannedMin,
      totalFocusMin,
      completedSessions: completedSessions.length,
      tasksByPriority,
      tasksByStatus,
      avgSessionMin: completedSessions.length > 0 
        ? Math.round(totalFocusMin / completedSessions.length) 
        : 0,
    };
  }, [tasks, sessions]);

  const statCards = [
    {
      title: 'Total Tasks',
      value: analytics.totalTasks,
      icon: Target,
      color: 'text-blue-600',
    },
    {
      title: 'Completed',
      value: analytics.completedTasks,
      icon: CheckCircle2,
      color: 'text-green-600',
    },
    {
      title: 'Completion Rate',
      value: `${analytics.completionRate}%`,
      icon: TrendingUp,
      color: 'text-purple-600',
    },
    {
      title: 'Focus Time',
      value: formatDuration(analytics.totalFocusMin),
      icon: Clock,
      color: 'text-orange-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">
            Track your productivity and progress over time
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            This Week
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold mt-2">{stat.value}</p>
              </div>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Task Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks by Priority */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-semibold mb-4">Tasks by Priority</h3>
          <div className="space-y-3">
            {Object.entries(analytics.tasksByPriority).map(([priority, count]) => (
              <div key={priority} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    priority === 'P1' ? 'bg-red-500' :
                    priority === 'P2' ? 'bg-orange-500' :
                    priority === 'P3' ? 'bg-blue-500' :
                    'bg-gray-500'
                  }`} />
                  <span className="font-medium">{priority}</span>
                </div>
                <span className="text-muted-foreground">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks by Status */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-semibold mb-4">Tasks by Status</h3>
          <div className="space-y-3">
            {Object.entries(analytics.tasksByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'done' ? 'bg-green-500' :
                    status === 'in-progress' ? 'bg-blue-500' :
                    'bg-gray-500'
                  }`} />
                  <span className="font-medium capitalize">{status.replace('-', ' ')}</span>
                </div>
                <span className="text-muted-foreground">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Focus Sessions Summary */}
      <div className="bg-card border rounded-lg p-6">
        <h3 className="font-semibold mb-4">Focus Sessions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{analytics.completedSessions}</div>
            <div className="text-sm text-muted-foreground mt-1">Completed Sessions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{formatDuration(analytics.totalFocusMin)}</div>
            <div className="text-sm text-muted-foreground mt-1">Total Focus Time</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{formatDuration(analytics.avgSessionMin)}</div>
            <div className="text-sm text-muted-foreground mt-1">Average Session</div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
        <h3 className="font-semibold mb-4">💡 Insights</h3>
        <div className="space-y-2 text-sm">
          {analytics.completionRate > 80 && (
            <p className="text-green-700 dark:text-green-300">
              🎉 Great job! You're completing over 80% of your tasks.
            </p>
          )}
          {analytics.completionRate < 50 && (
            <p className="text-orange-700 dark:text-orange-300">
              📈 Consider breaking down larger tasks into smaller, manageable pieces.
            </p>
          )}
          {analytics.totalFocusMin > 120 && (
            <p className="text-blue-700 dark:text-blue-300">
              ⏰ You've spent over 2 hours in focused work this period - excellent dedication!
            </p>
          )}
          {analytics.tasksByPriority.P1 > 5 && (
            <p className="text-red-700 dark:text-red-300">
              🔥 You have many P1 tasks. Consider if they all need to be highest priority.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};