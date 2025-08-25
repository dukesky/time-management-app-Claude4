import '@testing-library/jest-dom';

// Mock localforage for tests
vi.mock('localforage', () => ({
  default: {
    config: vi.fn(),
    getItem: vi.fn(() => Promise.resolve(null)),
    setItem: vi.fn(() => Promise.resolve()),
    removeItem: vi.fn(() => Promise.resolve()),
  },
}));

// Mock notifications for tests
Object.defineProperty(window, 'Notification', {
  writable: true,
  value: class Notification {
    static permission = 'default';
    static requestPermission = vi.fn(() => Promise.resolve('granted'));
    constructor(title: string, options?: NotificationOptions) {
      // Mock notification
    }
  },
});

// Mock matchMedia for theme tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});