# Debugging Guide

## Recent Issues and Fixes

### Issue: Add Task Button Not Working

**Problem**: The "Add Task" button in the Tasks page header was not responding to clicks.

**Root Cause**: The button was missing an `onClick` handler to trigger the command palette.

**Solution**: 
1. Created utility functions in `src/lib/command-palette-utils.ts` to programmatically open the command palette
2. Added custom event listeners to the CommandPalette component
3. Connected all "Add Task" buttons to use `openTaskCreation()` function

**Files Modified**:
- `src/components/command-palette.tsx` - Added custom event listeners
- `src/lib/command-palette-utils.ts` - New utility functions
- `src/features/tasks/pages/tasks-page.tsx` - Fixed Add Task button
- `src/components/layout/header.tsx` - Fixed header Add Task buttons

**How to Test**:
1. Navigate to Tasks page
2. Click "Add Task" button (should open command palette in task creation mode)
3. Try Cmd+K shortcut (should open command palette in command mode)
4. Try header "Add Task" button (should open task creation)

### Current Status: ✅ FIXED

## Common Debugging Steps

### 1. Build Issues
```bash
# Check TypeScript compilation
npm run typecheck

# Build for production
npm run build

# If build fails, check console for specific errors
```

### 2. Runtime Issues
```bash
# Start development server with detailed logging
npm run dev

# Check browser console for JavaScript errors
# Check Network tab for failed requests
```

### 3. Component Not Rendering
- Check if component is imported correctly
- Verify all required props are passed
- Check for TypeScript errors in the component
- Ensure parent components are rendering

### 4. State Management Issues
```bash
# Check Zustand store connections
# Verify store actions are called correctly
# Check if localStorage/IndexedDB data is persisting
```

### 5. Styling Issues
```bash
# Verify TailwindCSS classes are correct
# Check if custom CSS is conflicting
# Ensure responsive breakpoints are working
```

## Testing the App

### Manual Testing Checklist

**Basic Functionality**:
- [ ] App loads without errors
- [ ] All navigation links work
- [ ] Theme switching works
- [ ] Command palette opens with Cmd+K
- [ ] Add Task button opens command palette
- [ ] Task creation with natural language parsing
- [ ] Task list displays and filters work
- [ ] Calendar view loads
- [ ] Focus timer can be started
- [ ] Analytics page displays data

**Interactive Features**:
- [ ] Task status can be changed
- [ ] Tasks can be edited
- [ ] Time blocks can be created
- [ ] Search functionality works
- [ ] Mobile responsive design
- [ ] Keyboard navigation

**Data Persistence**:
- [ ] Tasks persist after page refresh
- [ ] Settings persist after page refresh
- [ ] Focus sessions are recorded
- [ ] Export/import functionality (if implemented)

### Automated Testing
```bash
# Run unit tests
npm run test

# Run E2E tests (requires Playwright setup)
npx playwright install
npm run test:e2e
```

## Common Error Solutions

### 1. "Module not found" errors
- Check import paths use correct @/ aliases
- Verify tsconfig.json paths configuration
- Ensure file exists at specified location

### 2. "Cannot read properties of undefined"
- Add null checks in components
- Verify store state is initialized
- Check for async data loading states

### 3. "Hydration mismatch" (if using SSR)
- Ensure client and server render same content
- Check for browser-only APIs in components

### 4. Performance Issues
- Check for unnecessary re-renders
- Verify useCallback/useMemo usage
- Monitor bundle size with `npm run build`

### 5. Accessibility Issues
```bash
# Check with screen reader
# Verify keyboard navigation
# Test color contrast
# Ensure focus indicators are visible
```

## Environment Setup

### Development
```bash
npm install
npm run dev
```

### Production
```bash
npm run build
npm run preview
```

### Testing
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Linting
npm run lint

# Type checking
npm run typecheck
```