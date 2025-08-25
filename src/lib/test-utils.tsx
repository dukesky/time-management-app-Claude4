import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/components/theme-provider';

// Create a custom render function that includes providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };

// Mock data generators for tests
export const mockTask = (overrides = {}) => ({
  id: 'test-task-id',
  title: 'Test Task',
  notes: 'Test notes',
  project: 'Test Project',
  priority: 'P2' as const,
  estimateMin: 30,
  due: '2025-08-25T14:00:00Z',
  tags: ['test', 'mock'],
  status: 'todo' as const,
  createdAt: '2025-08-24T10:00:00Z',
  updatedAt: '2025-08-24T10:00:00Z',
  ...overrides,
});

export const mockTimeBlock = (overrides = {}) => ({
  id: 'test-block-id',
  taskId: 'test-task-id',
  title: 'Test Block',
  start: '2025-08-25T14:00:00Z',
  end: '2025-08-25T15:00:00Z',
  color: '#2563EB',
  ...overrides,
});

export const mockFocusSession = (overrides = {}) => ({
  id: 'test-session-id',
  startedAt: '2025-08-24T14:00:00Z',
  durationMin: 25,
  type: 'focus' as const,
  taskId: 'test-task-id',
  completed: false,
  ...overrides,
});