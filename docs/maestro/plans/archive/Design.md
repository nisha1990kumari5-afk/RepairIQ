# REPAIRIQ - Design System

## 1. Color Palette
- **Primary**: #2563eb (blue) - buttons, links
- **Secondary**: #10b981 (green) - success states
- **Warning**: #dc2626 (red) - danger alerts
- **Success**: #fbbf24 (yellow) - success messages
- **Background**: #f3f4f6 (light) / #111827 (dark) - system preference
- **Text**: #111827 (dark) / #f3f4f6 (light) - high contrast

## 2. Typography
- **Font**: System-ui (sans-serif) - matches OS defaults
- **Headings**: 
  - H1: 1.75rem (28px), 700 weight
  - H2: 1.5rem (24px), 600 weight
  - H3: 1.25rem (20px), 500 weight
- **Body**: 1rem (16px), 400 weight
- **Small**: 0.875rem (14px), 500 weight
- **Font scaling**: Respect user zoom (no fixed px)

## 3. Design System Components
### Layout
- **Container**: max-w-5xl (480px) centered on desktop, full width on mobile
- **Grid**: 12-column layout (mobile: 1-2 columns, tablet: 3-4, desktop: 6-8)
- **Spacing**: 
  - Global: 1.5rem (24px) between major sections
  - Section: 2rem (32px) between containers
  - Inline: 1rem (16px) between elements

### Buttons
- **Primary**: bg-primary, text-white, hover:bg-primary/90
- **Secondary**: bg-transparent, border-primary, text-primary
- **Success**: bg-success, text-white
- **Danger**: bg-warning, text-red-600
- **Size**: sm (0.875rem), base (1rem), lg (1.125rem)

### Inputs
- **Text field**: border-primary, rounded-md, focus:ring-primary
- **Text area**: border-primary, rounded-md, min-h-10, auto-resize
- **File upload**: border-primary, rounded-md, text-sm

### Typography Scale
- H1: 1.75rem (28px)
- H2: 1.5rem (24px)
- H3: 1.25rem (20px)
- H4: 1.125rem (18px)
- Body: 1rem (16px)
- Small: 0.875rem (14px)

### Color Application Rules
- **Primary**: Buttons, links, active states
- **Secondary**: Success states, secondary buttons
- **Warning**: Alerts, danger buttons, error messages
- **Success**: Success messages, checkmarks
- **Background**: Section backgrounds, card backgrounds
- **Text**: All body text, headings

### Component Behavior
- **Hover states**: 10% opacity change for primary buttons
- **Focus states**: 2px solid ring-primary, outline-none
- **Disabled states**: Opacity 50%, cursor-not-allowed
- **Active states**: 5% opacity change for secondary buttons

## 4. Navigation System
- **Header**: 
  - Logo (left): "RepairIQ" with icon
  - Search (center): 
    - Input field with placeholder "Search devices or problems"
    - Clear button (×) on focus
    - Dropdown suggestions (max 5)
  - Category tabs (right):
    - "Phones", "Laptops", "Headphones" - pill buttons
    - Active tab has underline indicator
- **Footer**:
  - Copyright, privacy policy, terms
  - Small text, centered

## 5. Page Layouts
### Home Page
- **Hero section**: 
  - Headline: "Find device repair help in 3 steps"
  - Subtext: "Search for your device, browse issues, get guided help"
  - Search input (centered)
  - "Learn how it works" link (secondary button)
- **Results section**: 
  - Grid of popular devices (iPhone, MacBook, AirPods)
  - "Browse all devices" button
- **Feature section**:
  - 3-column grid: "Step-by-step guidance", "Safety-first approach", "Photo assistance"
  - Each column with icon, headline, short description

### Device Detail Page
- **Header**: 
  - Device name + back button
  - Category pill (e.g., "iPhone 15")
- **Problem list**: 
  - Grid of common issues
  - Each item: icon, title, "View steps" button
- **Step detail**:
  - Step number indicator (top)
  - Instruction text
  - Optional image placeholder
  - Safety warning (yellow background)
  - "Next" / "Previous" / "Restart" buttons

### Search Results Page
- **Header**: 
  - Search input (top)
  - "Showing X results" text
  - Filter options (device type, category)
- **Results grid**:
  - Card layout: device image + name + problem count
  - Hover: "View details" button
  - Empty state message with illustration

## 6. Mobile-First Behavior
- **Breakpoints**: 
  - Mobile: ≤767px (1 column)
  - Tablet: 768-1023px (2-3 columns)
  - Desktop: ≥1024px (3-4 columns)
- **Touch targets**: ≥44px minimum
- **Swipe gestures**: 
  - Horizontal swipe on device lists
  - Vertical scroll for long content
- **Menu**: 
  - Hamburger menu on mobile (collapsed header)
  - Expands to full navigation drawer
  - Dark mode support

## 7. Dark Mode
- **Trigger**: System preference or manual toggle
- **Colors**: 
  - Background: #111827 (dark) / #f3f4f6 (light)
  - Text: #f3f4f6 (dark) / #111827 (light)
  - Primary: #3b82f6 (dark) / #2563eb (light)
- **Toggle location**: 
  - Header (right side)
  - Settings modal
  - Auto-detect via OS preference

## 8. Interaction Guidelines
- **Animation**: 
  - Subtle transitions (0.2s ease)
  - No auto-play videos
  - Reduced motion respects prefers-reduced-motion
- **Feedback**: 
  - Toast notifications for success/error
  - Visual indicator for step completion
  - Button hover states
- **Error handling**: 
  - Inline error messages (red text)
  - Toast for critical errors
  - Step validation before proceeding

## 9. Component Specifications
### Card Component
- **Border**: 1px solid #e5e7eb
- **Radius**: 0.5rem
- **Padding**: 1.5rem
- **Shadow**: 0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.06)
- **Hover**: transform: translateY(-1px), box-shadow increases

### Step Progress Indicator
- **Active step**: filled circle, primary color
- **Completed steps**: empty circle, secondary color
- **Future steps**: outline circle, light gray
- **Position**: top of step content, centered

## 10. Accessibility Requirements
- **Color contrast**: 
  - Text: 4.5:1 minimum (WCAG AA)
  - UI components: 3:1 minimum
- **Keyboard navigation**: 
  - Tab order follows visual order
  - Focus visible on all interactive elements
  - Enter/Space activates buttons/links
- **Screen reader**: 
  - Semantic HTML elements
  - ARIA labels where needed (e.g., custom buttons)
  - Logical heading structure (h1-h4)
- **Images**: 
  - alt text for all meaningful images
  - Decorative images: aria-hidden="true"
- **Forms**: 
  - Labels associated with inputs (visually hidden if needed)
  - Error messages linked to inputs
  - Instructions visible without relying on color

---

*Design system is implementation-agnostic; components should be built with vanilla CSS or minimal utility classes.*