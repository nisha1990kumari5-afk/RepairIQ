# REPAIRIQ - Frontend Design and Development Skill Ecosystem

## Overview

This skill provides a comprehensive framework for professional frontend design and development in the RepairIQ project. It integrates with all supported coding agents to deliver production-quality, accessible, responsive, and performant user interfaces that meet Embarko competition requirements.

## Core Components

### 1. Skill Discovery and Integration

Agents should use the `using-superpowers` skill to discover relevant skills for frontend development:

- **Frontend UI Engineering**: `frontend-ui-engineering` skill for building production-quality interfaces
- **Accessibility**: `ecc:accessibility` skill for WCAG 2.1 AA compliance
- **Design System**: `frontend-design-direction` skill for consistent visual design
- **Responsive Design**: `front-end-responsive-design` skill for mobile-first layouts
- **Component Architecture**: `component-architecture` skill for modular, reusable components

### 2. Skill Integration Protocol

All agents must follow this integration process:

1. **Discovery**: Use `using-superpowers:brainstorming` to identify relevant skills
2. **Validation**: Verify skill compatibility with RepairIQ requirements
3. **Configuration**: Set up agent-specific skill configurations in settings.json
4. **Validation**: Confirm skill execution through test cases

## Required Capabilities

The ecosystem must support:

- **Production UI Components**: Buttons, forms, navigation, modals, cards
- **Responsive Layouts**: Mobile-first, tablet, desktop breakpoints
- **Accessibility**: WCAG 2.1 AA compliance with keyboard navigation
- **Performance**: <3s load on 3G, <150KB bundle size
- **Design Systems**: Consistent color, typography, spacing, and component patterns
- **Visual Quality**: Professional aesthetic with no generic "AI look"
- **Interaction Patterns**: Subtle animations, micro-interactions, clear feedback

## Agent-Specific Skill Configuration

### Claude Code
- Install `frontend-ui-engineering` skill
- Configure for vanilla JS/Vite environment
- Enable accessibility checks in settings

### OpenCode
- Use `code-review-and-quality` skill for UI component validation
- Integrate with `design-consultation` skill for visual reviews

### Antigravity
- Use `design-system` skill for consistent visual language
- Implement `responsive-layout` skill for adaptive interfaces

## Skill Usage Patterns

### Component Development
```tsx
// Use frontend-ui-engineering skill pattern:
<Component>
  <ComponentHeader>
    <ComponentTitle>Content</ComponentTitle>
  </ComponentHeader>
  <ComponentBody>
    <ComponentContent>
      <!-- Actual content -->
    </ComponentBody>
  </ComponentBody>
</Component>
```

### Accessibility Compliance
- Use `ecc:accessibility` skill for WCAG 2.1 AA checks
- Implement proper ARIA labels and keyboard navigation
- Ensure color contrast meets 4.5:1 minimum

### Responsive Design
- Use `front-end-responsive-design` skill patterns:
  - Mobile-first breakpoints (≤767px, 768-1023px, ≥1024px)
  - Touch targets ≥44px minimum
  - System preference detection for dark mode

### Performance Optimization
- Use `performance-optimization` skill for:
  - Bundle analysis and code splitting
  - Image optimization (WebP, lazy loading)
  - Cache headers via Embarko
  - Lighthouse CI integration

## Skill Validation

All agents must validate:

1. **Skill Compatibility**: Ensure skill matches project requirements
2. **Configuration**: Verify proper setup in agent settings
3. **Execution**: Test skill output against acceptance criteria
4. **Documentation**: Record skill usage and results

## Required Tools and Skills

| Category | Skills | Purpose |
|----------|--------|---------|
| UI Engineering | `frontend-ui-engineering`, `design-html` | Component building and HTML structure |
| Accessibility | `ecc:accessibility`, `design-consultation` | WCAG compliance and inclusive design |
| Performance | `performance-optimization`, `optimize-web-animations` | Load speed and rendering optimization |
| Design Systems | `design-system`, `design-consultation` | Consistent visual language |
| Testing | `test-driven-development`, `qa-only` | UI component validation |

## Implementation Roadmap

### Phase 01: Core UI Shell
- Initialize Vite project with vanilla JS
- Create responsive header with search functionality
- Implement mobile-first layout with category tabs
- Set up basic routing with pushState

### Phase 02: Component Architecture
- Build reusable UI components with proper structure
- Implement state management patterns
- Create accessibility-compliant components

### Phase 03: Design System Implementation
- Establish color palette and typography scale
- Define spacing and layout guidelines
- Implement consistent component patterns

## Validation and Testing

All UI work must pass:

- [ ] Keyboard navigation testing
- [ ] Screen reader compatibility
- [ ] Color contrast validation (4.5:1 minimum)
- [ ] Responsive breakpoints testing
- [ ] Performance metrics (Lighthouse ≥90)
- [ ] Bundle size verification (<150KB)
- [ ] Accessibility audit pass (axe-core)

## Next Steps

1. **Read** all foundation documents (PRD.md, Architecture.md, Rules.md, Phases.md, Design.md, Memory.md, AGENTS.md)
2. **Apply** corrections from the audit table
3. **Begin Phase 01** implementation after verification
4. **Update AGENTS.md** with next agent instructions

This skill serves as the central entry point for all frontend design and development work in RepairIQ. Agents should use it to discover, configure, and validate relevant skills for their tasks.