# Rules

## Implementation Patterns

### React Component Patterns
- Always use functional components with TypeScript interfaces
- Use `const` and arrow functions for component definitions
- Implement React.memo() strategically for performance optimization
- Use custom hooks for reusable logic extraction
- Implement proper component composition over inheritance

### Naming Conventions
- **Components**: PascalCase with ALM prefix (e.g., `ALMTrainingCard`)
- **Files**: PascalCase for components (e.g., `ALMTrainingCard.tsx`)
- **Variables/Functions**: camelCase (e.g., `useTrainingData`)
- **Constants**: UPPERCASE (e.g., `API_ENDPOINTS`)
- **CSS Classes**: camelCase in modules (e.g., `cardContainer`)

### File Organization
- Components in `src/almLib/components/ComponentName/`
- Each component folder contains:
  - `ComponentName.tsx` (main component)
  - `ComponentName.module.css` (styles)
  - `ComponentName.utils.ts` (utilities if needed)
  - `index.ts` (re-export)
- Custom hooks in `src/almLib/hooks/componentName/`
- Utilities in `src/almLib/utils/`

### State Management
- Use `useState` for local component state
- Use `useReducer` for complex state logic
- Use `useContext` for shared state across components
- Implement proper state initialization and cleanup

## Tooling Preferences

### Code Quality
- **ESLint**: Enforce coding standards and catch errors
- **Prettier**: Consistent code formatting (single quotes, 2-space indentation)
- **TypeScript**: Strict mode enabled, no `any` types
- **Git Hooks**: Pre-commit hooks for linting and formatting

### Testing Strategy
- **Jest**: Unit testing framework
- **React Testing Library**: Component testing with user-centric approach
- **Cypress**: E2E testing (when applicable)
- Target 80%+ test coverage for components

### Development Workflow
- **Webpack**: Module bundling with hot reload
- **Babel**: JavaScript transpilation
- **PostCSS**: CSS processing and optimization
- **Source Maps**: Enabled for development debugging

### Performance Tools
- **React DevTools**: Component profiling
- **Lighthouse**: Performance auditing
- **Bundle Analyzer**: Bundle size monitoring
- **Code Splitting**: Dynamic imports for large components

## Evolution of Decisions

### Recent Changes (2024-03-21)
- Implemented priority-based file naming (00-05) for memory bank files
- Established dash-separated naming convention for documentation
- Created structured memory bank system for consistent documentation
- Standardized component organization patterns

### Architectural Decisions
- **CSS Modules**: Chosen over styled-components for better performance
- **TypeScript**: Strict mode enforced for type safety
- **Functional Components**: Preferred over class components
- **Accessibility-First**: WCAG compliance built into component design

### Documentation Standards
- All memory bank files use Markdown format
- Priority-based numbering system (00-05)
- Dash-separated file names for consistency
- Regular updates to active-context.md and progress-log.md

## Reusable Approaches

### Component Development Workflow
1. **Planning Phase**
   - Define component requirements and props interface
   - Create component structure in appropriate directory
   - Set up basic TypeScript interfaces

2. **Implementation Phase**
   - Build component with accessibility in mind
   - Implement CSS modules for styling
   - Add proper TypeScript typing
   - Create custom hooks if needed

3. **Testing Phase**
   - Write unit tests for component logic
   - Test accessibility with screen readers
   - Verify responsive design
   - Check performance metrics

4. **Documentation Phase**
   - Add JSDoc comments for public APIs
   - Create usage examples
   - Document props and interfaces
   - Update relevant memory bank files

### Error Handling Patterns
- Use try/catch blocks in async operations
- Implement error boundaries for UI error handling
- Provide meaningful error messages to users
- Log errors for debugging purposes

### Performance Optimization
- Implement lazy loading for large components
- Use React.memo() for expensive renders
- Optimize bundle size with code splitting
- Monitor and optimize Web Core Vitals

### Accessibility Guidelines
- Use semantic HTML elements
- Implement proper ARIA attributes
- Ensure keyboard navigation support
- Maintain color contrast ratios
- Test with screen readers

## Team Preferences

### Code Review Process
- All changes require pull request reviews
- Focus on type safety, accessibility, and performance
- Ensure documentation updates accompany code changes
- Verify test coverage for new features

### Git Workflow
- Feature branch workflow with descriptive names
- Conventional commit messages for clarity
- Regular rebasing to maintain clean history
- Squash commits for cleaner merge history

### Communication Standards
- Update memory bank files after significant changes
- Document architectural decisions and rationale
- Share performance insights and optimizations
- Maintain consistent coding standards across team

Last Updated: 2024-03-21 