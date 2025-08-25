import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DialogFooter } from '@/components/ui/dialog';
import { Task, Priority, TaskStatus } from '@/lib/types';
import { useToast } from '@/components/ui/use-toast';

interface TaskEditFormProps {
  task: Task;
  onSave: (updatedTask: Partial<Task>) => void;
  onCancel: () => void;
}

export const TaskEditForm = ({ task, onSave, onCancel }: TaskEditFormProps) => {
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes || '');
  const [project, setProject] = useState(task.project || '');
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [estimateMin, setEstimateMin] = useState(task.estimateMin?.toString() || '');
  const [due, setDue] = useState(task.due ? format(new Date(task.due), "yyyy-MM-dd'T'HH:mm") : '');
  const [tags, setTags] = useState(task.tags.join(', '));
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!title.trim()) {
        toast({
          title: 'Validation Error',
          description: 'Task title is required.',
          variant: 'destructive',
        });
        return;
      }

      // Parse tags
      const parsedTags = tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      // Parse estimate
      const parsedEstimate = estimateMin ? parseInt(estimateMin, 10) : undefined;
      if (estimateMin && (isNaN(parsedEstimate!) || parsedEstimate! <= 0)) {
        toast({
          title: 'Validation Error',
          description: 'Please enter a valid time estimate in minutes.',
          variant: 'destructive',
        });
        return;
      }

      // Parse due date
      const parsedDue = due ? new Date(due).toISOString() : undefined;
      if (due && (!parsedDue || isNaN(new Date(parsedDue).getTime()))) {
        toast({
          title: 'Validation Error',
          description: 'Please enter a valid due date.',
          variant: 'destructive',
        });
        return;
      }

      const updatedTask: Partial<Task> = {
        title: title.trim(),
        notes: notes.trim() || undefined,
        project: project.trim() || undefined,
        priority,
        status,
        estimateMin: parsedEstimate,
        due: parsedDue,
        tags: parsedTags,
        updatedAt: new Date().toISOString(),
      };

      await onSave(updatedTask);
      
      toast({
        title: 'Task Updated',
        description: 'Your task has been successfully updated.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update task. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityOptions: { value: Priority; label: string; description: string }[] = [
    { value: 'P1', label: 'P1 - Critical', description: 'Urgent and important' },
    { value: 'P2', label: 'P2 - High', description: 'Important but not urgent' },
    { value: 'P3', label: 'P3 - Medium', description: 'Normal priority' },
    { value: 'P4', label: 'P4 - Low', description: 'Nice to have' },
  ];

  const statusOptions: { value: TaskStatus; label: string; description: string }[] = [
    { value: 'todo', label: 'To Do', description: 'Not started' },
    { value: 'in-progress', label: 'In Progress', description: 'Currently working on it' },
    { value: 'done', label: 'Done', description: 'Completed' },
  ];

  const commonEstimates = [
    { value: '15', label: '15 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '45', label: '45 minutes' },
    { value: '60', label: '1 hour' },
    { value: '90', label: '1.5 hours' },
    { value: '120', label: '2 hours' },
    { value: '240', label: '4 hours' },
    { value: '480', label: '8 hours' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">
          Title <span className="text-destructive">*</span>
        </label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title..."
          required
        />
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label htmlFor="notes" className="text-sm font-medium">
          Notes
        </label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add additional details..."
          rows={3}
        />
      </div>

      {/* Project */}
      <div className="space-y-2">
        <label htmlFor="project" className="text-sm font-medium">
          Project
        </label>
        <Input
          id="project"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          placeholder="e.g., Work, Personal, Home..."
        />
      </div>

      {/* Priority and Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Priority</label>
          <Select value={priority} onValueChange={(value: Priority) => setPriority(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {priorityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <Select value={status} onValueChange={(value: TaskStatus) => setStatus(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div>
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Time Estimate and Due Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="estimate" className="text-sm font-medium">
            Time Estimate (minutes)
          </label>
          <div className="space-y-2">
            <Input
              id="estimate"
              type="number"
              value={estimateMin}
              onChange={(e) => setEstimateMin(e.target.value)}
              placeholder="e.g., 60"
              min="1"
              max="480"
            />
            <div className="flex flex-wrap gap-1">
              {commonEstimates.map((estimate) => (
                <Button
                  key={estimate.value}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs h-6 px-2"
                  onClick={() => setEstimateMin(estimate.value)}
                >
                  {estimate.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="due" className="text-sm font-medium">
            Due Date & Time
          </label>
          <Input
            id="due"
            type="datetime-local"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <label htmlFor="tags" className="text-sm font-medium">
          Tags
        </label>
        <Input
          id="tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="e.g., urgent, meeting, development (separate with commas)"
        />
        <p className="text-xs text-muted-foreground">
          Separate multiple tags with commas
        </p>
      </div>

      {/* Actions */}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogFooter>
    </form>
  );
};