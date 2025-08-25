import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { 
  Plus, 
  Search, 
  Calendar, 
  Timer, 
  BarChart3, 
  Settings,
  CheckSquare,
} from 'lucide-react';
import { useTaskStore } from '@/stores/tasks';
import { parseTaskInput, validateParsedTask } from '@/lib/task-parser';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

export const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'command' | 'task'>('command');
  const navigate = useNavigate();
  const { createTask, tasks } = useTaskStore();
  const { toast } = useToast();

  // Listen for keyboard shortcut and custom events
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    const handleOpenCommand = () => {
      setOpen(true);
      setMode('command');
    };

    const handleOpenTask = () => {
      setOpen(true);
      setMode('task');
    };

    document.addEventListener('keydown', down);
    document.addEventListener('open-command-palette', handleOpenCommand);
    document.addEventListener('open-task-creation', handleOpenTask);
    
    return () => {
      document.removeEventListener('keydown', down);
      document.removeEventListener('open-command-palette', handleOpenCommand);
      document.removeEventListener('open-task-creation', handleOpenTask);
    };
  }, []);

  // Reset state when closing
  useEffect(() => {
    if (!open) {
      setSearch('');
      setMode('command');
    }
  }, [open]);

  const handleTaskCreate = async () => {
    if (!search.trim()) return;

    try {
      const parsed = parseTaskInput(search);
      const validation = validateParsedTask(parsed);

      if (!validation.isValid) {
        toast({
          title: 'Invalid task',
          description: validation.errors.join(', '),
          variant: 'destructive',
        });
        return;
      }

      await createTask(parsed);
      
      toast({
        title: 'Task created',
        description: `"${parsed.title}" has been added to your tasks.`,
      });

      setOpen(false);
    } catch (error) {
      toast({
        title: 'Error creating task',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const commands = [
    {
      group: 'Navigation',
      items: [
        {
          id: 'nav-tasks',
          label: 'Go to Tasks',
          icon: CheckSquare,
          onSelect: () => navigate('/tasks'),
        },
        {
          id: 'nav-calendar',
          label: 'Go to Calendar',
          icon: Calendar,
          onSelect: () => navigate('/calendar'),
        },
        {
          id: 'nav-focus',
          label: 'Go to Focus',
          icon: Timer,
          onSelect: () => navigate('/focus'),
        },
        {
          id: 'nav-analytics',
          label: 'Go to Analytics',
          icon: BarChart3,
          onSelect: () => navigate('/analytics'),
        },
        {
          id: 'nav-settings',
          label: 'Go to Settings',
          icon: Settings,
          onSelect: () => navigate('/settings'),
        },
      ],
    },
    {
      group: 'Actions',
      items: [
        {
          id: 'new-task',
          label: 'Create new task',
          icon: Plus,
          onSelect: () => setMode('task'),
        },
        {
          id: 'search-tasks',
          label: 'Search tasks',
          icon: Search,
          onSelect: () => {
            navigate('/tasks');
            setOpen(false);
          },
        },
      ],
    },
  ];

  if (mode === 'task') {
    return (
      <Command.Dialog 
        open={open} 
        onOpenChange={setOpen}
        label="Create new task"
        className={cn(
          'fixed inset-0 z-50',
          'flex items-start justify-center pt-[20vh]',
          'bg-black/50'
        )}
      >
        <div className="w-full max-w-2xl mx-4 bg-background rounded-lg border shadow-lg">
          <div className="flex items-center border-b px-3">
            <Plus className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder="Type your task... (e.g., 'Review code #work p2 1h tomorrow 2pm')"
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleTaskCreate();
                } else if (e.key === 'Escape') {
                  setMode('command');
                  setSearch('');
                }
              }}
              autoFocus
            />
          </div>
          
          <div className="p-4 space-y-3">
            <div className="text-sm text-muted-foreground">
              <div className="font-medium mb-2">Quick syntax help:</div>
              <ul className="space-y-1 text-xs">
                <li>• <code>#tag</code> to add tags (e.g., #work, #home)</li>
                <li>• <code>p1-p4</code> for priority (p1 = highest)</li>
                <li>• <code>30m, 1h, 2h30m</code> for time estimates</li>
                <li>• <code>today, tomorrow, friday 5pm</code> for due dates</li>
              </ul>
            </div>
            
            {search && (
              <div className="border-t pt-3">
                <div className="flex gap-2">
                  <button
                    onClick={handleTaskCreate}
                    className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Create Task
                  </button>
                  <button
                    onClick={() => setMode('command')}
                    className="px-3 py-2 border rounded-md hover:bg-accent text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Command.Dialog>
    );
  }

  return (
    <Command.Dialog 
      open={open} 
      onOpenChange={setOpen}
      label="Command menu"
      className={cn(
        'fixed inset-0 z-50',
        'flex items-start justify-center pt-[20vh]',
        'bg-black/50'
      )}
    >
      <div className="w-full max-w-lg mx-4 bg-background rounded-lg border shadow-lg">
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Command.Input
            value={search}
            onValueChange={setSearch}
            placeholder="Type a command or search..."
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <Command.List className="max-h-80 overflow-y-auto p-1">
          <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
            No results found.
          </Command.Empty>

          {commands.map((group) => (
            <Command.Group key={group.group} heading={group.group}>
              {group.items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={item.label}
                  onSelect={() => {
                    item.onSelect();
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 px-2 py-2 text-sm rounded-md cursor-pointer hover:bg-accent aria-selected:bg-accent"
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Command.Item>
              ))}
            </Command.Group>
          ))}

          {/* Recent tasks for quick access */}
          {tasks.length > 0 && (
            <Command.Group heading="Recent Tasks">
              {tasks.slice(0, 5).map((task) => (
                <Command.Item
                  key={task.id}
                  value={task.title}
                  onSelect={() => {
                    navigate('/tasks');
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 px-2 py-2 text-sm rounded-md cursor-pointer hover:bg-accent aria-selected:bg-accent"
                >
                  <CheckSquare className="h-4 w-4" />
                  <span className="truncate">{task.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}
        </Command.List>
      </div>
    </Command.Dialog>
  );
};