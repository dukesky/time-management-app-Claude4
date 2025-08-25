# TimeFlow - Smart Time Management App

A modern, responsive time management application built with React 18, TypeScript, and Vite. Features task management, calendar time blocking, Pomodoro focus sessions, and productivity analytics.

## ✨ Features

### Core Features (MVP)
- **Task Management**: Full CRUD with priority levels, estimates, due dates, tags, and projects
- **Quick Add**: Natural language parser (⌘/Ctrl+K) for rapid task creation
- **Time Blocking**: Drag-and-drop calendar with day/week views and conflict detection
- **Pomodoro Timer**: Configurable focus sessions with desktop notifications
- **Analytics Dashboard**: Progress tracking, completion rates, and productivity insights
- **Responsive Design**: Mobile-first approach with desktop optimization

### Technical Features
- **Local-First**: Data stored in IndexedDB with export/import capabilities
- **Accessibility**: WCAG AA compliant with keyboard navigation and screen reader support
- **Dark Mode**: System-aware theme with manual override
- **Offline Ready**: Works without internet connection
- **Type Safe**: Full TypeScript coverage with strict mode

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **State Management**: Zustand with persistence
- **UI Framework**: TailwindCSS + Radix UI primitives
- **Date Handling**: date-fns
- **Storage**: IndexedDB via localforage
- **Testing**: Vitest + React Testing Library + Playwright
- **Code Quality**: ESLint (Airbnb), Prettier, Husky pre-commit hooks

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation
```bash
# Clone and install dependencies
git clone <repository-url>
cd time-management-app-Claude4
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run unit tests
npm run test:e2e     # Run E2E tests
npm run lint         # Lint code
npm run typecheck    # TypeScript type checking
```

## 📖 Usage Guide

### Quick Task Creation
Press `⌘/Ctrl+K` to open the command palette, then type naturally:
- `"Review code #work p2 1h tomorrow 2pm"` → Creates a P2 work task due tomorrow at 2pm with 1-hour estimate
- `"Grocery shopping #personal p3 30m today"` → Creates a P3 personal task due today with 30min estimate

### Keyboard Shortcuts
- `⌘/Ctrl+K` - Command palette / Quick add
- `/` - Focus search (when in tasks view)
- `Esc` - Close modals/palettes

### Task Parser Syntax
- `#tag` - Add tags (e.g., `#work`, `#home`)
- `p1-p4` - Set priority (P1 = highest)
- `30m`, `1h`, `2h30m` - Time estimates
- `today`, `tomorrow`, `friday 5pm` - Due dates with optional times

### Task Editing Features
- **Quick Status Toggle**: Click the circle icon to cycle through todo → in-progress → done
- **Inline Title Edit**: Double-click any task title for quick editing
- **Full Edit Modal**: Click the ⋯ menu → Edit for comprehensive editing
- **Rich Form Fields**: Edit title, notes, project, priority, status, time estimates, due dates, and tags
- **Smart Validation**: Form validation with helpful error messages
- **Quick Actions**: Delete tasks with confirmation dialog

## 🎨 Design System

### Colors
- **Primary**: #2563EB (Blue 600)
- **Success**: #10B981 (Emerald 500)
- **Warning**: #F59E0B (Amber 500)
- **Danger**: #EF4444 (Red 500)

### Typography
- **Font**: Inter (Google Fonts)
- **Sizes**: 12px (xs) → 24px (2xl)

### Accessibility
- WCAG AA color contrast ratios
- Keyboard navigation for all interactions
- Screen reader friendly with proper ARIA labels
- Respects `prefers-reduced-motion`

## 📱 Responsive Breakpoints

- **sm**: 360px - Small mobile
- **md**: 768px - Tablet
- **lg**: 1024px - Desktop
- **xl**: 1280px - Large desktop

## 🧪 Testing

### Test Coverage
The project includes comprehensive testing at multiple levels:

- **Unit Tests**: 36+ tests covering utilities, parsers, and business logic
- **Component Tests**: UI component behavior and accessibility
- **Integration Tests**: Feature workflows and store interactions  
- **E2E Tests**: Critical user journeys across browsers

### Test Categories

#### 1. Unit Tests (Vitest + React Testing Library)
```bash
# Run all unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run with coverage report
npm run test:coverage

# Run specific test file
npm run test src/lib/__tests__/task-parser.test.ts
```

**Coverage Areas:**
- ✅ Task parsing with natural language input
- ✅ Date utilities and formatting functions
- ✅ Task urgency calculations
- ✅ Time range overlap detection
- ✅ UI component rendering and interactions
- ✅ Button variants and accessibility

#### 2. End-to-End Tests (Playwright)
```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npx playwright test --ui

# Run specific test file
npx playwright test e2e/basic-flow.spec.ts

# Run tests in headed mode (see browser)
npx playwright test --headed
```

**E2E Test Scenarios:**
- ✅ App loading and initial state
- ✅ Task creation via command palette
- ✅ Navigation between pages
- ✅ Theme switching functionality
- ✅ Keyboard navigation and accessibility

#### 3. Manual Testing Checklist

**Core Functionality:**
- [ ] Quick task creation (⌘/Ctrl+K)
- [ ] Task CRUD operations
- [ ] Time block creation in calendar
- [ ] Pomodoro timer start/pause/stop
- [ ] Analytics data display
- [ ] Theme switching (light/dark/system)
- [ ] Responsive layout on mobile

**Accessibility Testing:**
- [ ] Tab navigation through all interactive elements
- [ ] Screen reader compatibility (test with VoiceOver/NVDA)
- [ ] High contrast mode support
- [ ] Keyboard shortcuts work correctly
- [ ] Focus indicators visible

**Performance Testing:**
- [ ] App loads quickly (< 3 seconds)
- [ ] Smooth interactions (no lag)
- [ ] Large task lists perform well (100+ tasks)
- [ ] No memory leaks during extended use

### Testing on Custom Port (localhost:3050)

To run the app on port 3050 for testing:

```bash
# Method 1: Set port in package.json (temporary)
npm run dev -- --port 3050

# Method 2: Use environment variable
PORT=3050 npm run dev

# Method 3: Modify vite.config.ts server.port setting
# Change port: 3000 to port: 3050 in vite.config.ts
```

### Test Data & Scenarios

The app includes seed data for testing:
- **Sample Tasks**: 7 pre-loaded tasks with various priorities and statuses
- **Time Blocks**: 4 scheduled time blocks for demonstration
- **Default Settings**: Configured Pomodoro settings and preferences

**Test Scenarios to Try:**

1. **Task Management Flow:**
   ```
   1. Press Cmd+K to open command palette
   2. Type: "Fix bug #development p1 2h tomorrow 10am"
   3. Press Enter to create task
   4. Navigate to Tasks page
   5. Verify task appears with correct metadata
   6. Click status circle to toggle task status
   7. Double-click task title for quick inline editing
   8. Click the ⋯ menu button for full edit modal or delete
   9. Test the comprehensive edit form with all fields
   ```

2. **Calendar Interaction:**
   ```
   1. Navigate to Calendar page
   2. Switch between Day and Week views
   3. Try creating a time block by clicking empty space
   4. Verify conflict detection with overlapping blocks
   5. Drag task from task list to calendar (if implemented)
   ```

3. **Pomodoro Session:**
   ```
   1. Go to Focus page
   2. Adjust timer settings in Settings
   3. Start a focus session
   4. Test pause/resume functionality
   5. Complete session and check notifications
   6. View session history in Analytics
   ```

4. **Analytics Dashboard:**
   ```
   1. Create several tasks with different statuses
   2. Complete some Pomodoro sessions
   3. Navigate to Analytics page
   4. Verify completion rates calculate correctly
   5. Check time tracking displays properly
   ```

### Browser Compatibility Testing

**Desktop Browsers:**
- ✅ Chrome 100+
- ✅ Firefox 100+
- ✅ Safari 14+
- ✅ Edge 100+

**Mobile Browsers:**
- ✅ iOS Safari 14+
- ✅ Android Chrome 100+
- ✅ Samsung Internet 14+

### Performance Benchmarks

**Lighthouse Scores (Target):**
- Performance: ≥ 90 (desktop), ≥ 85 (mobile)
- Accessibility: ≥ 90
- Best Practices: ≥ 90
- SEO: ≥ 90

**Load Time Targets:**
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Cumulative Layout Shift: < 0.1

### Debugging Tests

**Common Issues and Solutions:**

1. **Tests fail due to timing:**
   ```bash
   # Increase test timeout
   npm run test -- --timeout=10000
   ```

2. **E2E tests fail on different ports:**
   ```bash
   # Update baseURL in playwright.config.ts
   baseURL: 'http://localhost:3050'
   ```

3. **Component tests fail with provider errors:**
   ```bash
   # Check test-utils.tsx wrapper setup
   # Ensure all required providers are included
   ```

### Continuous Integration

Tests run automatically on:
- ✅ Every git push to main/develop branches
- ✅ All pull requests
- ✅ Multiple Node.js versions (18.x, 20.x)
- ✅ Multiple browsers for E2E tests

View CI status: Check GitHub Actions tab in repository

## 📊 Architecture

### State Management
- **Zustand**: Lightweight state management with TypeScript support
- **React Query**: Server state caching and synchronization (ready for API integration)
- **Stores**: Separate stores for tasks, calendar, focus sessions, and settings

### Data Flow
```
User Interaction → Store Action → Storage Service → IndexedDB
                                ↓
Component ← Store State Update ← Storage Service
```

### File Structure
```
src/
├── app/                 # Routing configuration
├── components/
│   ├── ui/             # Reusable UI primitives
│   └── layout/         # Layout components
├── features/           # Feature-based organization
│   ├── tasks/
│   ├── calendar/
│   ├── focus/
│   ├── analytics/
│   └── settings/
├── stores/             # Zustand stores
├── services/           # External service adapters
├── lib/                # Utilities and helpers
└── styles/             # Global styles and tokens
```

## 🔧 Configuration

### Environment Variables
```bash
# Optional: Analytics or API endpoints
VITE_API_URL=https://api.example.com
VITE_ANALYTICS_ID=your-analytics-id
```

### Settings Customization
All user preferences are stored locally and can be configured in the Settings page:
- Theme (light/dark/system)
- Pomodoro timer durations
- Notification preferences
- Week start day

## 🚢 Deployment

### Build for Production
```bash
npm run build       # Creates ./dist folder
npm run preview     # Test production build locally
```

### Hosting Options
- **Static Hosting**: Vercel, Netlify, GitHub Pages
- **Self-hosted**: Any web server (serves static files)

The app is completely client-side and doesn't require a backend server.

## 🛣 Roadmap

### Completed ✅
- Task CRUD with natural language parsing
- Time blocking calendar
- Pomodoro focus timer
- Analytics dashboard
- Responsive design
- Accessibility compliance
- Local storage with export/import

### Planned Features 🔄
- [ ] PWA offline support
- [ ] Calendar integrations (Google Calendar, Outlook)
- [ ] Team collaboration features
- [ ] Advanced analytics with charts
- [ ] Mobile app (React Native)
- [ ] API backend for multi-device sync

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and add tests
4. Ensure linting passes: `npm run lint`
5. Commit changes: `git commit -m 'Add amazing feature'`
6. Push and create a Pull Request

### Code Style
- ESLint configuration based on Airbnb style guide
- Prettier for consistent formatting
- TypeScript strict mode enabled
- Pre-commit hooks ensure code quality

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Icons**: [Lucide React](https://lucide.dev/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/)
- **Styling**: [TailwindCSS](https://tailwindcss.com/)
- **Date Utilities**: [date-fns](https://date-fns.org/)

---

**TimeFlow** - Built with ❤️ for productivity enthusiasts