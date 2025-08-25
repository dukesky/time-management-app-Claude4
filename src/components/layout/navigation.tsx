import { NavLink } from 'react-router-dom';
import { 
  CheckSquare, 
  Calendar, 
  Timer, 
  BarChart3, 
  Settings,
  Folder,
  Tag,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTaskStore } from '@/stores/tasks';
import { useFocusStore } from '@/stores/focus';

interface NavigationProps {
  mobile?: boolean;
}

export const Navigation = ({ mobile = false }: NavigationProps) => {
  const { tasks, getOverdueTasks, getDueSoonTasks } = useTaskStore();
  const { isActive } = useFocusStore();
  
  const overdueCount = getOverdueTasks().length;
  const dueSoonCount = getDueSoonTasks().length;
  const totalTasks = tasks.filter(t => t.status !== 'done').length;

  const navItems = [
    {
      to: '/tasks',
      icon: CheckSquare,
      label: 'Tasks',
      badge: totalTasks > 0 ? totalTasks : null,
      badgeVariant: overdueCount > 0 ? 'destructive' : 'default',
    },
    {
      to: '/calendar',
      icon: Calendar,
      label: 'Calendar',
      badge: dueSoonCount > 0 ? dueSoonCount : null,
      badgeVariant: 'warning',
    },
    {
      to: '/focus',
      icon: Timer,
      label: 'Focus',
      badge: null,
      indicator: isActive ? 'active' : null,
    },
    {
      to: '/analytics',
      icon: BarChart3,
      label: 'Analytics',
      badge: null,
    },
    {
      to: '/settings',
      icon: Settings,
      label: 'Settings',
      badge: null,
      className: mobile ? '' : 'lg:hidden', // Only show in mobile
    },
  ].filter(item => !item.className || mobile);

  if (mobile) {
    return (
      <nav className="flex justify-around py-2">
        {navItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 px-2 py-1 rounded-md text-xs transition-colors',
                'hover:text-foreground hover:bg-accent',
                isActive
                  ? 'text-foreground bg-accent'
                  : 'text-muted-foreground'
              )
            }
          >
            <div className="relative">
              <item.icon className="h-5 w-5" />
              {item.badge && (
                <span className={cn(
                  'absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-xs font-medium',
                  item.badgeVariant === 'destructive' 
                    ? 'bg-destructive text-destructive-foreground'
                    : item.badgeVariant === 'warning'
                    ? 'bg-warning text-white'
                    : 'bg-primary text-primary-foreground'
                )}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
              {item.indicator === 'active' && (
                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-500 animate-pulse" />
              )}
            </div>
            <span className="truncate max-w-[60px]">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    );
  }

  // Desktop navigation
  return (
    <nav className="flex flex-col p-4 gap-2">
      <div className="space-y-1">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">
          Main
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                'hover:text-foreground hover:bg-accent',
                isActive
                  ? 'text-foreground bg-accent border border-border'
                  : 'text-muted-foreground'
              )
            }
          >
            <div className="relative">
              <item.icon className="h-4 w-4" />
              {item.indicator === 'active' && (
                <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              )}
            </div>
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className={cn(
                'flex items-center justify-center px-2 py-1 rounded-full text-xs font-medium',
                item.badgeVariant === 'destructive' 
                  ? 'bg-destructive/10 text-destructive'
                  : item.badgeVariant === 'warning'
                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300'
                  : 'bg-primary/10 text-primary'
              )}>
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      {/* Quick Links */}
      <div className="mt-8 space-y-1">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">
          Quick Access
        </div>
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent w-full text-left transition-colors">
          <Folder className="h-4 w-4" />
          <span>Work Project</span>
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent w-full text-left transition-colors">
          <Tag className="h-4 w-4" />
          <span>Priority Tasks</span>
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent w-full text-left transition-colors">
          <Timer className="h-4 w-4" />
          <span>Today's Focus</span>
        </button>
      </div>
    </nav>
  );
};