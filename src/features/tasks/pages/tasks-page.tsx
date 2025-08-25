import { useEffect } from 'react';
import { useTaskStore } from '@/stores/tasks';
import { Button } from '@/components/ui/button';
import { Plus, Filter } from 'lucide-react';
import { openTaskCreation } from '@/lib/command-palette-utils';
import { TaskItem } from '../components/task-item';

export const TasksPage = () => {
  const { 
    tasks, 
    isLoading, 
    error, 
    filter,
    loadTasks, 
    setFilter,
    getFilteredTasks 
  } = useTaskStore();

  const filteredTasks = getFilteredTasks();

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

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
        Error loading tasks: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">
            {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>
        <Button onClick={openTaskCreation}>
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'todo', 'in-progress', 'done', 'overdue'].map((filterValue) => (
          <Button
            key={filterValue}
            variant={filter === filterValue ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(filterValue as any)}
          >
            {filterValue === 'in-progress' ? 'In Progress' : 
             filterValue.charAt(0).toUpperCase() + filterValue.slice(1)}
          </Button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No tasks found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Press <kbd className="px-2 py-1 bg-muted rounded">Cmd+K</kbd> to add your first task
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div key={task.id} className="group">
                <TaskItem task={task} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};