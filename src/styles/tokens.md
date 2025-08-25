# Design Tokens

## Colors

### Primary Palette
- **Primary**: `#2563EB` (blue-600) - Main brand color for CTAs, links
- **Primary Hover**: `#1D4ED8` (blue-700) - Hover state for primary elements
- **Surface Light**: `#FFFFFF` - Light mode background
- **Surface Dark**: `#0B1220` - Dark mode background
- **Muted Text**: `#6B7280` (gray-500) - Secondary text, placeholders

### Status Colors
- **Success**: `#10B981` (emerald-500) - Completed tasks, success states
- **Warning**: `#F59E0B` (amber-500) - Due soon, warnings
- **Danger**: `#EF4444` (red-500) - Overdue, errors, destructive actions

### Priority Colors
- **P1**: Red (Urgent) - `#EF4444`
- **P2**: Orange (High) - `#F59E0B` 
- **P3**: Blue (Medium) - `#2563EB`
- **P4**: Gray (Low) - `#6B7280`

## Typography

### Font Family
- **Primary**: Inter (Google Fonts)
- **Fallback**: system-ui, sans-serif

### Font Sizes
- **xs**: 12px - Small labels, metadata
- **sm**: 14px - Body text, secondary information  
- **base**: 16px - Default body text
- **lg**: 18px - Subheadings
- **xl**: 20px - Section headings
- **2xl**: 24px - Page titles

### Font Weights
- **Light**: 300 - Optional light text
- **Normal**: 400 - Default body text
- **Medium**: 500 - Emphasis, labels
- **Semibold**: 600 - Headings, important UI text
- **Bold**: 700 - Strong emphasis

## Spacing Scale

Based on 4px increments:
- **1**: 4px
- **2**: 8px  
- **3**: 12px
- **4**: 16px
- **6**: 24px
- **8**: 32px
- **12**: 48px
- **16**: 64px
- **18**: 72px (custom for specific layouts)

## Border Radius

- **sm**: 6px - Small elements, tags
- **md**: 8px - Inputs, buttons  
- **lg**: 12px - Cards, modals
- **xl**: 16px - Large containers
- **full**: 50% - Circular elements

## Shadows & Elevation

- **sm**: `0 1px 2px 0 rgb(0 0 0 / 0.05)` - Subtle elevation
- **md**: `0 4px 6px -1px rgb(0 0 0 / 0.1)` - Default cards
- **lg**: `0 10px 15px -3px rgb(0 0 0 / 0.1)` - Modals, dropdowns
- **xl**: `0 20px 25px -5px rgb(0 0 0 / 0.1)` - Heavy elevation

## Breakpoints

- **sm**: 360px - Small mobile
- **md**: 768px - Tablet  
- **lg**: 1024px - Desktop
- **xl**: 1280px - Large desktop

## Animation & Motion

### Duration
- **Fast**: 150ms - Micro-interactions
- **Default**: 200ms - Standard transitions
- **Slow**: 300ms - Complex animations

### Easing
- **Ease Out**: `cubic-bezier(0, 0, 0.2, 1)` - Entering animations
- **Ease In**: `cubic-bezier(0.4, 0, 1, 1)` - Exiting animations
- **Ease In Out**: `cubic-bezier(0.4, 0, 0.2, 1)` - Bi-directional

## Usage Guidelines

### Accessibility
- Minimum color contrast ratio: 4.5:1 for normal text, 3:1 for large text
- Focus indicators must be visible and consistent
- Support for `prefers-reduced-motion`
- Touch targets minimum 44px for mobile

### Responsive Design
- Mobile-first approach
- Flexible grid system
- Scalable typography (using rem/em when appropriate)
- Consistent spacing across breakpoints