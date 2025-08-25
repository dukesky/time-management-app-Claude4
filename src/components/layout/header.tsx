import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Clock, 
  Search, 
  Sun, 
  Moon, 
  Monitor, 
  Settings,
  Plus,
  Command,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/components/theme-provider';
import { useTaskStore } from '@/stores/tasks';
import { cn, formatShortcut } from '@/lib/utils';
import { openTaskCreation, openCommandPalette } from '@/lib/command-palette-utils';

export const Header = () => {
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const { searchQuery, setSearchQuery } = useTaskStore();
  const [showSearch, setShowSearch] = useState(false);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
      case '/tasks':
        return 'Tasks';
      case '/calendar':
        return 'Calendar';
      case '/focus':
        return 'Focus';
      case '/analytics':
        return 'Analytics';
      case '/settings':
        return 'Settings';
      default:
        return 'TimeFlow';
    }
  };

  const cycleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'light':
        return <Sun className="h-4 w-4" />;
      case 'dark':
        return <Moon className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      // Command palette will handle this
    }
    if (e.key === '/' && !showSearch) {
      e.preventDefault();
      setShowSearch(true);
    }
  };

  return (
    <header 
      className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      onKeyDown={handleKeyDown}
    >
      <div className="flex h-16 items-center px-4 lg:px-6">
        {/* Logo and Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg hidden sm:inline">TimeFlow</span>
          </div>
          <div className="hidden lg:block">
            <div className="h-4 w-px bg-border" />
          </div>
          <h1 className="font-medium text-foreground hidden lg:block">
            {getPageTitle()}
          </h1>
        </div>

        {/* Center - Search */}
        <div className="flex-1 max-w-md mx-4 lg:mx-8">
          {showSearch || location.pathname === '/tasks' ? (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tasks... (Press / to focus)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => !searchQuery && setShowSearch(false)}
                autoFocus={showSearch}
                className="pl-9 pr-4"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 h-6 w-6 p-0 -translate-y-1/2"
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearch(false);
                  }}
                >
                  ×
                </Button>
              )}
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSearch(true)}
              className="w-full justify-start text-muted-foreground"
            >
              <Search className="mr-2 h-4 w-4" />
              Search...
              <span className="ml-auto text-xs">
                {formatShortcut('/')}
              </span>
            </Button>
          )}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-1 lg:gap-2">
          {/* Quick Add Button */}
          <Button
            size="sm"
            className="hidden sm:flex"
            onClick={openTaskCreation}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Task
            <span className="ml-2 text-xs opacity-60">
              {formatShortcut('Cmd+K')}
            </span>
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="sm:hidden"
            onClick={openTaskCreation}
          >
            <Plus className="h-4 w-4" />
          </Button>

          {/* Command Palette Hint */}
          <Button
            variant="outline"
            size="sm"
            className="hidden lg:flex"
            onClick={openCommandPalette}
          >
            <Command className="h-4 w-4 mr-2" />
            {formatShortcut('Cmd+K')}
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={cycleTheme}
            title={`Current theme: ${theme}`}
          >
            {getThemeIcon()}
          </Button>

          {/* Settings (Desktop) */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:flex"
            onClick={() => window.location.pathname = '/settings'}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};