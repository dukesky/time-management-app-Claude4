import { ReactNode } from 'react';
import { Header } from './header';
import { Navigation } from './navigation';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background font-sans antialiased">
      <Header />
      <div className="flex h-[calc(100vh-64px)]">
        {/* Desktop Navigation - Left sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:top-16 lg:border-r lg:bg-muted/10">
          <Navigation />
        </div>
        
        {/* Main Content */}
        <main className={cn(
          'flex-1 flex flex-col overflow-hidden',
          'lg:ml-64' // Offset for desktop sidebar
        )}>
          <div className="flex-1 overflow-auto p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
      
      {/* Mobile Navigation - Bottom bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <Navigation mobile />
      </div>
    </div>
  );
};