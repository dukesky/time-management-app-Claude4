import { useState } from 'react';
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  PlayCircle,
  Calendar,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useTaskStore } from '@/stores/tasks';
import { Task } from '@/lib/types';
import { formatRelativeDate, formatDuration, getTaskUrgency, getPriorityColor, getStatusColor } from '@/lib/utils';
import { TaskEditForm } from './task-edit-form';

interface TaskItemProps {
  task: Task;
}

export const TaskItem = ({ task }: TaskItemProps) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const { updateTask, deleteTask, markComplete, markInProgress, markTodo } = useTaskStore();

  const urgency = getTaskUrgency(task.due);

  const handleStatusToggle = async () => {
    try {
      if (task.status === 'done') {
        await markTodo(task.id);
      } else if (task.status === 'in-progress') {
        await markComplete(task.id);
      } else {
        await markInProgress(task.id);
      }
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(task.id);
      } catch (error) {
        console.error('Failed to delete task:', error);
      }
    }
  };

  const handleEdit = async (updatedTask: Partial<Task>) => {
    try {
      await updateTask({ id: task.id, ...updatedTask });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error('Failed to update task:', error);
      // Don't close modal if update failed
    }
  };

  const handleTitleEdit = () => {
    if (editTitle.trim() !== task.title && editTitle.trim().length > 0) {
      updateTask({ id: task.id, title: editTitle.trim() });
    } else {
      setEditTitle(task.title);
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleEdit();
    } else if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditingTitle(false);
    }
  };

  const getStatusIcon = () => {
    switch (task.status) {
      case 'done':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'in-progress':
        return <PlayCircle className="h-4 w-4 text-blue-600" />;
      default:
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div 
      className={`group border rounded-lg p-4 hover:bg-accent/50 transition-colors ${
        task.status === 'done' ? 'opacity-75' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Status Toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="p-0 h-6 w-6"
          onClick={handleStatusToggle}
        >
          {getStatusIcon()}
        </Button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            {isEditingTitle ? (
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleTitleEdit}
                onKeyDown={handleTitleKeyPress}
                className="h-8 text-base font-medium"
                autoFocus
              />
            ) : (
              <h3 
                className={`font-medium cursor-pointer hover:bg-accent/20 rounded px-1 py-0.5 -mx-1 transition-colors ${
                  task.status === 'done' ? 'line-through text-muted-foreground' : ''
                }`}
                onDoubleClick={() => setIsEditingTitle(true)}
                title="Double-click to edit"
              >
                {task.title}
              </h3>
            )}
            
            {/* Actions Menu */}
            <div className="flex items-center gap-1">
              {/* Direct Edit Button */}
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 opacity-70 group-hover:opacity-100 hover:opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              
              {/* More Actions Menu */}
              <Button
                variant="ghost"
                size="sm"
                className="p-0 h-6 w-6 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
              
              {isMenuOpen && (
                <>
                  {/* Backdrop to close menu */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsMenuOpen(false)}
                  />
                  
                  <div className="absolute right-0 top-6 z-20 min-w-[160px] bg-background border rounded-md shadow-lg py-1">
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        handleDelete();
                      }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-accent text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Notes */}
          {task.notes && (
            <p className={`text-sm mt-1 ${
              task.status === 'done' ? 'text-muted-foreground' : 'text-muted-foreground'
            }`}>
              {task.notes}
            </p>
          )}

          {/* Metadata */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {/* Priority */}
            <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>

            {/* Status */}
            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
              {task.status.replace('-', ' ')}
            </span>

            {/* Due Date */}
            {task.due && (
              <span className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 ${
                urgency === 'overdue' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                urgency === 'due-soon' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300' :
                'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}>
                <Calendar className="h-3 w-3" />
                {formatRelativeDate(task.due)}
              </span>
            )}

            {/* Time Estimate */}
            {task.estimateMin && (
              <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDuration(task.estimateMin)}
              </span>
            )}

            {/* Project */}
            {task.project && (
              <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300">
                {task.project}
              </span>
            )}

            {/* Tags */}
            {task.tags.map((tag) => (
              <span key={tag} className="px-2 py-1 bg-muted rounded text-xs">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          <TaskEditForm 
            task={task} 
            onSave={handleEdit}
            onCancel={() => setIsEditModalOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};