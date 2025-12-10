# Unit Test Implementation Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Testing Stack Overview](#testing-stack-overview)
3. [Identifying What to Test](#identifying-what-to-test)
4. [Test Organization](#test-organization)
5. [Step-by-Step Implementation](#step-by-step-implementation)
6. [Component Testing Patterns](#component-testing-patterns)
7. [Hook Testing Patterns](#hook-testing-patterns)
8. [Utility Function Testing](#utility-function-testing)
9. [Mocking Strategy](#mocking-strategy)
10. [Best Practices](#best-practices)
11. [Common Pitfalls and Solutions](#common-pitfalls-and-solutions)
12. [Running and Debugging Tests](#running-and-debugging-tests)
13. [Real-World Examples](#real-world-examples)
14. [Checklists](#checklists)
15. [Quick Reference](#quick-reference)

---

## Introduction

### Purpose of Unit Testing

Unit tests serve as:
- **Documentation**: Tests describe how components/functions should behave
- **Safety Net**: Catch regressions when refactoring
- **Design Tool**: Writing tests helps identify design issues
- **Confidence**: Deploy with confidence knowing code works as expected

### When to Write Tests

Write tests for:
- ✅ All new components, hooks, and utility functions
- ✅ Bug fixes (write test that fails, then fix the bug)
- ✅ Critical user flows
- ✅ Complex business logic
- ✅ Reusable utilities

### Testing Philosophy

```mermaid
graph TD
    A[Write Code] --> B{Is it testable?}
    B -->|No| C[Refactor for testability]
    B -->|Yes| D[Write Tests]
    C --> D
    D --> E[Ensure tests pass]
    E --> F[Commit code]
```

**Core Principles:**
1. **Test behavior, not implementation**: Focus on what users see and do
2. **Keep tests simple**: One concept per test
3. **Make tests independent**: Each test should run in isolation
4. **Write readable tests**: Tests are documentation for future developers

---

## Testing Stack Overview

### Technologies Used

| Technology | Purpose | Documentation |
|------------|---------|---------------|
| **Jest** | Test runner and assertion library | [Jest Docs](https://jestjs.io/) |
| **React Testing Library** | Component testing utilities | [RTL Docs](https://testing-library.com/react) |
| **@testing-library/jest-dom** | Custom Jest matchers for DOM | [jest-dom Docs](https://github.com/testing-library/jest-dom) |
| **@testing-library/user-event** | User interaction simulation | [user-event Docs](https://testing-library.com/docs/user-event/intro) |

### Project Configuration

```javascript
// jest.config.js (simplified)
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/config/jest/setupTests.js'],
  moduleNameMapper: {
    '\\.(css|scss)$': '<rootDir>/config/jest/cssTransform.js',
    '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/config/jest/fileTransform.js',
  },
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
  },
};
```

### Available Test Utilities

```typescript
// src/almLib/tests/common/hoc.tsx
// Pre-configured wrapper with Redux, Router, and other providers
import { withProviders } from '../../tests/common/hoc';

// DeviceTypeProvider for responsive components
import { DeviceTypeProvider } from '../../contextProviders/DeviceContextProvider';

// Store for Redux testing
import store from '../../../store/APIStore';
```

---

## Identifying What to Test

### Decision Tree: Should I Test This?

```mermaid
graph TD
    A[New Code?] --> B{What type?}
    B -->|Component| C[Test Component]
    B -->|Hook| D[Test Hook]
    B -->|Utility| E[Test Utility]
    B -->|Type/Interface| F[No Test Needed]
    
    C --> G{Complexity?}
    G -->|High| H[Priority 1: Test Immediately]
    G -->|Medium| I[Priority 2: Test Before Commit]
    G -->|Low| J[Priority 3: Add to Backlog]
    
    D --> H
    E --> K{Pure Function?}
    K -->|Yes| I
    K -->|No| H
```

### What to Test: Components

#### ✅ Always Test

1. **Rendering**
   - Component renders without crashing
   - Conditional rendering based on props
   - Different states (loading, error, success)

2. **User Interactions**
   - Click events
   - Form submissions
   - Keyboard navigation
   - Focus management

3. **Props**
   - Required props validation
   - Optional props with defaults
   - Prop changes trigger re-renders

4. **State Management**
   - Initial state
   - State updates
   - Side effects (useEffect)

5. **Accessibility**
   - ARIA attributes
   - Semantic HTML
   - Keyboard accessibility

#### ⚠️ Consider Testing

- Performance optimizations (memo, useCallback, useMemo)
- Edge cases (empty arrays, null values, extreme numbers)
- Integration with context providers
- Redux actions/state updates

#### ❌ Don't Test

- Third-party library internals
- CSS styling details
- Implementation details (internal state variable names)

### What to Test: Custom Hooks

```mermaid
graph LR
    A[Custom Hook] --> B[Initial Return Value]
    A --> C[State Changes]
    A --> D[Side Effects]
    A --> E[Error Handling]
    A --> F[Cleanup]
```

#### Test Coverage for Hooks

1. **Initial state**: What does the hook return initially?
2. **State updates**: How does state change with actions?
3. **Side effects**: Are useEffect hooks called correctly?
4. **Error handling**: How does the hook handle errors?
5. **Cleanup**: Are resources cleaned up on unmount?

### What to Test: Utility Functions

```typescript
// Priority Matrix for Utility Functions

High Priority (Must Test):
├── Functions with complex logic
├── Functions used across multiple components
├── Functions that transform data
└── Functions that handle errors

Medium Priority (Should Test):
├── String manipulation functions
├── Date/time formatting
├── Validation functions
└── Helper functions

Low Priority (Nice to Test):
├── Simple getters/setters
├── Constants
└── Type guards
```

---

## Test Organization

### File Naming Conventions

```
✅ Correct:
- PrimeCatalogFilterListItem.spec.tsx
- useFilterState.spec.ts
- formatDate.spec.ts

❌ Incorrect:
- PrimeCatalogFilterListItem.test.tsx  (use .spec, not .test)
- PrimeCatalogFilterListItem-spec.tsx  (use dot, not dash)
- primeCatalogFilterListItem.spec.tsx  (match original file casing)
```

### Directory Structure

```
ui.frontend/
├── src/
│   ├── almLib/
│   │   ├── components/
│   │   │   └── Catalog/
│   │   │       └── PrimeCatalogFilters/
│   │   │           └── PrimeCatalogFilterListItem.tsx
│   │   ├── hooks/
│   │   │   └── useFilterState.ts
│   │   ├── utils/
│   │   │   └── filters.ts
│   │   └── tests/
│   │       ├── common/
│   │       │   └── hoc.tsx (test utilities)
│   │       ├── components/
│   │       │   └── PrimeCatalogFilterListItem/
│   │       │       └── PrimeCatalogFilterListItem.spec.tsx
│   │       ├── hooks/
│   │       │   └── useFilterState.spec.ts
│   │       └── utils/
│   │           └── filters.spec.ts
```

### Test File Anatomy

```typescript
/**
 * Standard Test File Structure
 */

// 1. Copyright and License Header
/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
...
*/

// 2. Imports
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import ComponentToTest from '../ComponentToTest';

// 3. Mocks (before any other code)
jest.mock('../dependency', () => ({
  mockFunction: jest.fn(),
}));

// 4. Test Suite
describe('ComponentToTest', () => {
  
  // 5. Setup
  const mockProps = { /* ... */ };
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  // 6. Test Cases (organized by feature)
  describe('Rendering', () => {
    it('should render without crashing', () => {
      // test implementation
    });
  });
  
  describe('User Interactions', () => {
    it('should call onClick when button is clicked', () => {
      // test implementation
    });
  });
});
```

---

## Step-by-Step Implementation

### Process Flowchart

```mermaid
flowchart TD
    Start[Start: New Component/Function] --> Analyze[Analyze Code]
    Analyze --> Identify[Identify Test Cases]
    Identify --> Create[Create Test File]
    Create --> Setup[Set Up Mocks & Fixtures]
    Setup --> Write[Write Test Cases]
    Write --> Run[Run Tests]
    Run --> Pass{Tests Pass?}
    Pass -->|No| Debug[Debug Failures]
    Debug --> Write
    Pass -->|Yes| Review[Review Coverage]
    Review --> Complete{Complete?}
    Complete -->|No| Identify
    Complete -->|Yes| Done[Commit Code]
```

### Step 1: Analyze the Code

**Questions to Ask:**

1. **What does this code do?**
   - Main functionality
   - Expected inputs and outputs
   - Side effects

2. **What are the dependencies?**
   - Props/parameters
   - External functions/hooks
   - Context providers
   - Redux store

3. **What are the edge cases?**
   - Null/undefined values
   - Empty arrays/objects
   - Error conditions
   - Loading states

**Example Analysis:**

```typescript
// Component: PrimeCatalogFilterListItem.tsx
// Purpose: Renders a list of filter items with checkboxes

Dependencies:
├── Props: filter, updateFilters, searchFilters, clearFilterSearch
├── Context: DeviceTypeProvider
├── Redux: filterState from store
├── Child Components: PrimeCheckbox, SearchField, ALMLoader
└── Utils: GetTranslation, FILTER constants

Test Cases Needed:
├── Rendering
│   ├── Renders with valid filter
│   ├── Renders null when no filter
│   ├── Shows loader when loading
│   └── Shows "no results" message
├── User Interactions
│   ├── Checkbox click calls updateFilters
│   ├── Search input calls searchFilters
│   └── Clear search calls clearFilterSearch
└── Edge Cases
    ├── Empty filter list
    ├── Missing filter type
    └── Mobile vs Desktop rendering
```

### Step 2: Create Test File

```bash
# Navigate to test directory
cd src/almLib/tests/components/

# Create component folder
mkdir PrimeCatalogFilterListItem

# Create test file
touch PrimeCatalogFilterListItem/PrimeCatalogFilterListItem.spec.tsx
```

### Step 3: Set Up Basic Structure

```typescript
/* eslint-disable testing-library/no-node-access */
/* eslint-disable testing-library/no-container */
/* eslint-disable testing-library/prefer-screen-queries */
/**
Copyright 2021 Adobe. All rights reserved.
...
*/

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import ComponentToTest from '../../../components/Path/ComponentToTest';
import { withProviders } from '../../common/hoc';

describe('ComponentToTest', () => {
  // Setup will go here
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  it('should render without crashing', () => {
    const WrappedComponent = withProviders(ComponentToTest, {});
    const { container } = render(<WrappedComponent />);
    expect(container).toBeInTheDocument();
  });
});
```

### Step 4: Add Mocks

```typescript
// Mock child components
jest.mock('../../../components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="alm-loader">Loading...</div>,
}));

// Mock utility functions
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
}));

// Mock Redux store
import store from '../../../../store/APIStore';
jest.spyOn(store, 'getState').mockReturnValue({
  catalog: {
    filterState: {
      showFilterLists: 'ALL',
      // ... other filter states
    },
  },
});
```

### Step 5: Create Test Fixtures

```typescript
describe('ComponentToTest', () => {
  // Mock functions
  const mockOnClick = jest.fn();
  const mockOnChange = jest.fn();
  
  // Mock data
  const mockFilter = {
    type: 'loTypes',
    label: 'Training Type',
    list: [
      { label: 'Course', value: 'course', checked: false },
      { label: 'Program', value: 'program', checked: true },
    ],
    canSearch: true,
    isLoading: false,
  };
  
  // Default props
  const defaultProps = {
    filter: mockFilter,
    onClick: mockOnClick,
    onChange: mockOnChange,
  };
  
  // Helper function
  const renderComponent = (props = {}) => {
    const finalProps = { ...defaultProps, ...props };
    const WrappedComponent = withProviders(ComponentToTest, finalProps);
    return render(<WrappedComponent />);
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  // Tests go here...
});
```

### Step 6: Write Test Cases

Use the **Arrange-Act-Assert** pattern:

```typescript
it('should call updateFilters when checkbox is clicked', () => {
  // Arrange: Set up test data and render component
  const mockUpdateFilters = jest.fn();
  const props = {
    filter: mockFilter,
    updateFilters: mockUpdateFilters,
  };
  const { container } = renderComponent(props);
  
  // Act: Perform the action
  const checkbox = container.querySelector('input[type="checkbox"]');
  fireEvent.click(checkbox!);
  
  // Assert: Verify the result
  expect(mockUpdateFilters).toHaveBeenCalledTimes(1);
  expect(mockUpdateFilters).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'loTypes',
      value: 'course',
    })
  );
});
```

### Step 7: Run Tests

```bash
# Run specific test file
npm test -- PrimeCatalogFilterListItem.spec.tsx --watchAll=false

# Run in watch mode
npm test -- PrimeCatalogFilterListItem.spec.tsx

# Run with coverage
npm test -- PrimeCatalogFilterListItem.spec.tsx --coverage --watchAll=false
```

### Step 8: Iterate and Improve

```mermaid
graph LR
    A[Run Tests] --> B{All Pass?}
    B -->|Yes| C[Check Coverage]
    B -->|No| D[Debug Failures]
    D --> E[Fix Tests/Code]
    E --> A
    C --> F{Coverage > 80%?}
    F -->|Yes| G[Done]
    F -->|No| H[Add More Tests]
    H --> A
```

---

## Component Testing Patterns

### Pattern 1: Basic Rendering

```typescript
describe('Rendering', () => {
  it('should render without crashing', () => {
    const { container } = renderComponent();
    expect(container).toBeInTheDocument();
  });
  
  it('should render with correct text content', () => {
    renderComponent({ title: 'Hello World' });
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });
  
  it('should render with correct data-automationid', () => {
    const { container } = renderComponent();
    const element = container.querySelector('[data-automationid="filter-item"]');
    expect(element).toBeInTheDocument();
  });
});
```

### Pattern 2: Conditional Rendering

```typescript
describe('Conditional Rendering', () => {
  it('should show loader when isLoading is true', () => {
    renderComponent({ isLoading: true });
    expect(screen.getByTestId('alm-loader')).toBeInTheDocument();
  });
  
  it('should hide content when isLoading is true', () => {
    const { container } = renderComponent({ isLoading: true });
    const content = container.querySelector('[data-automationid="content"]');
    expect(content).not.toBeInTheDocument();
  });
  
  it('should show error message when error is present', () => {
    renderComponent({ error: 'Something went wrong' });
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });
  
  it('should not render when required prop is missing', () => {
    const { container } = renderComponent({ filter: undefined });
    expect(container.firstChild).toBeNull();
  });
});
```

### Pattern 3: User Interactions

```typescript
describe('User Interactions', () => {
  it('should call onClick handler when button is clicked', () => {
    const mockOnClick = jest.fn();
    const { container } = renderComponent({ onClick: mockOnClick });
    
    const button = container.querySelector('button');
    fireEvent.click(button!);
    
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });
  
  it('should update input value when user types', () => {
    const mockOnChange = jest.fn();
    renderComponent({ onChange: mockOnChange });
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'test input' } });
    
    expect(mockOnChange).toHaveBeenCalledWith('test input');
  });
  
  it('should handle keyboard navigation', () => {
    const { container } = renderComponent();
    const button = container.querySelector('button');
    
    button?.focus();
    expect(button).toHaveFocus();
    
    fireEvent.keyDown(button!, { key: 'Enter' });
    // Assert expected behavior
  });
});
```

### Pattern 4: Props Validation

```typescript
describe('Props', () => {
  it('should render with required props', () => {
    const { container } = renderComponent({
      filter: mockFilter,
      updateFilters: jest.fn(),
    });
    expect(container).toBeInTheDocument();
  });
  
  it('should use default value for optional prop', () => {
    const { container } = renderComponent();
    const element = container.querySelector('[data-automationid="element"]');
    expect(element).toHaveClass('default-class');
  });
  
  it('should update when props change', () => {
    const { rerender } = renderComponent({ title: 'Initial Title' });
    expect(screen.getByText('Initial Title')).toBeInTheDocument();
    
    // Rerender with new props
    const WrappedComponent = withProviders(ComponentToTest, { title: 'New Title' });
    rerender(<WrappedComponent />);
    
    expect(screen.getByText('New Title')).toBeInTheDocument();
    expect(screen.queryByText('Initial Title')).not.toBeInTheDocument();
  });
});
```

### Pattern 5: Redux Integration

```typescript
describe('Redux Integration', () => {
  beforeEach(() => {
    jest.spyOn(store, 'getState').mockReturnValue({
      catalog: {
        filterState: {
          loTypes: { /* ... */ },
          catalogs: { /* ... */ },
        },
      },
    });
  });
  
  it('should read state from Redux store', () => {
    const { container } = renderComponent();
    // Component should use store state
    expect(container.querySelector('[data-filter-type="loTypes"]')).toBeInTheDocument();
  });
  
  it('should dispatch action when user interacts', () => {
    const mockDispatch = jest.fn();
    jest.mock('react-redux', () => ({
      ...jest.requireActual('react-redux'),
      useDispatch: () => mockDispatch,
    }));
    
    const { container } = renderComponent();
    const button = container.querySelector('button');
    fireEvent.click(button!);
    
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'EXPECTED_ACTION' })
    );
  });
});
```

### Pattern 6: Context Providers

```typescript
describe('Context Integration', () => {
  it('should render correctly on desktop', () => {
    // Mock window.innerWidth for desktop
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1200,
    });
    
    const WrappedComponent = () => (
      <DeviceTypeProvider>
        <ComponentToTest {...defaultProps} />
      </DeviceTypeProvider>
    );
    
    const Final = withProviders(WrappedComponent, {});
    const { container } = render(<Final />);
    
    expect(container.querySelector('.desktop-view')).toBeInTheDocument();
  });
  
  it('should render correctly on mobile', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500,
    });
    
    const WrappedComponent = () => (
      <DeviceTypeProvider>
        <ComponentToTest {...defaultProps} />
      </DeviceTypeProvider>
    );
    
    const Final = withProviders(WrappedComponent, {});
    const { container } = render(<Final />);
    
    expect(container.querySelector('.mobile-view')).toBeInTheDocument();
  });
});
```

### Pattern 7: Accessibility Testing

```typescript
describe('Accessibility', () => {
  it('should have proper ARIA attributes', () => {
    const { container } = renderComponent();
    
    const element = container.querySelector('[role="region"]');
    expect(element).toHaveAttribute('aria-label', 'Filters');
    expect(element).toHaveAttribute('aria-expanded', 'true');
  });
  
  it('should render semantic HTML', () => {
    const { container } = renderComponent();
    
    const list = container.querySelector('ul');
    expect(list).toBeInTheDocument();
    
    const listItems = container.querySelectorAll('li');
    expect(listItems.length).toBeGreaterThan(0);
  });
  
  it('should be keyboard navigable', () => {
    const { container } = renderComponent();
    const buttons = container.querySelectorAll('button');
    
    buttons.forEach(button => {
      expect(button).toHaveAttribute('tabIndex');
    });
  });
});
```

### Pattern 8: Async Behavior

```typescript
describe('Async Behavior', () => {
  it('should load data on mount', async () => {
    const mockFetchData = jest.fn().mockResolvedValue({ data: 'test' });
    
    renderComponent({ fetchData: mockFetchData });
    
    await waitFor(() => {
      expect(mockFetchData).toHaveBeenCalled();
    });
    
    expect(screen.getByText('test')).toBeInTheDocument();
  });
  
  it('should show loading state while fetching', async () => {
    const mockFetchData = jest.fn(() => 
      new Promise(resolve => setTimeout(() => resolve({ data: 'test' }), 100))
    );
    
    renderComponent({ fetchData: mockFetchData });
    
    expect(screen.getByTestId('alm-loader')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.queryByTestId('alm-loader')).not.toBeInTheDocument();
    });
  });
  
  it('should handle errors gracefully', async () => {
    const mockFetchData = jest.fn().mockRejectedValue(new Error('Failed to fetch'));
    
    renderComponent({ fetchData: mockFetchData });
    
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

---

## Hook Testing Patterns

### Testing Custom Hooks with `renderHook`

```typescript
import { renderHook, act } from '@testing-library/react';
import useFilterState from '../../../hooks/useFilterState';

describe('useFilterState', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => useFilterState());
    
    expect(result.current.filters).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });
  
  it('should update filters when action is called', () => {
    const { result } = renderHook(() => useFilterState());
    
    act(() => {
      result.current.updateFilters({ type: 'loTypes', value: 'course' });
    });
    
    expect(result.current.filters).toContainEqual({
      type: 'loTypes',
      value: 'course',
    });
  });
  
  it('should handle side effects', async () => {
    const mockFetch = jest.fn().mockResolvedValue({ data: 'test' });
    
    const { result, waitForNextUpdate } = renderHook(() => 
      useFilterState({ fetchData: mockFetch })
    );
    
    await waitForNextUpdate();
    
    expect(mockFetch).toHaveBeenCalled();
    expect(result.current.data).toBe('test');
  });
  
  it('should cleanup on unmount', () => {
    const mockCleanup = jest.fn();
    
    const { unmount } = renderHook(() => {
      useEffect(() => {
        return mockCleanup;
      }, []);
      return useFilterState();
    });
    
    unmount();
    
    expect(mockCleanup).toHaveBeenCalled();
  });
});
```

### Testing Hooks with Dependencies

```typescript
describe('useFilterState with dependencies', () => {
  it('should update when dependencies change', () => {
    const { result, rerender } = renderHook(
      ({ userId }) => useUserData(userId),
      { initialProps: { userId: '123' } }
    );
    
    expect(result.current.userId).toBe('123');
    
    rerender({ userId: '456' });
    
    expect(result.current.userId).toBe('456');
  });
});
```

---

## Utility Function Testing

### Pure Functions

```typescript
// filters.ts
export const formatFilterLabel = (label: string): string => {
  return label.replace(/alm\.catalog\./, '').replace(/\./g, ' ');
};

// filters.spec.ts
describe('formatFilterLabel', () => {
  it('should remove alm.catalog prefix', () => {
    expect(formatFilterLabel('alm.catalog.loType.course')).toBe('loType course');
  });
  
  it('should replace dots with spaces', () => {
    expect(formatFilterLabel('skill.level.advanced')).toBe('skill level advanced');
  });
  
  it('should handle empty string', () => {
    expect(formatFilterLabel('')).toBe('');
  });
  
  it('should handle string without prefix', () => {
    expect(formatFilterLabel('simple.label')).toBe('simple label');
  });
});
```

### Functions with Side Effects

```typescript
// api.ts
export const fetchFilters = async (catalogId: string): Promise<Filter[]> => {
  const response = await fetch(`/api/filters/${catalogId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch filters');
  }
  return response.json();
};

// api.spec.ts
describe('fetchFilters', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  it('should fetch filters successfully', async () => {
    const mockFilters = [{ type: 'loTypes', list: [] }];
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockFilters,
    });
    
    const result = await fetchFilters('123');
    
    expect(global.fetch).toHaveBeenCalledWith('/api/filters/123');
    expect(result).toEqual(mockFilters);
  });
  
  it('should throw error when fetch fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
    });
    
    await expect(fetchFilters('123')).rejects.toThrow('Failed to fetch filters');
  });
});
```

### Complex Logic Functions

```typescript
// validators.ts
export const validateFilter = (filter: Filter): ValidationResult => {
  const errors: string[] = [];
  
  if (!filter.type) {
    errors.push('Filter type is required');
  }
  
  if (!filter.list || filter.list.length === 0) {
    errors.push('Filter list cannot be empty');
  }
  
  if (filter.canSearch && !filter.searchQuery) {
    errors.push('Search query is required for searchable filters');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

// validators.spec.ts
describe('validateFilter', () => {
  const validFilter: Filter = {
    type: 'loTypes',
    list: [{ label: 'Course', value: 'course' }],
    canSearch: false,
  };
  
  it('should return valid for correct filter', () => {
    const result = validateFilter(validFilter);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  
  it('should return error when type is missing', () => {
    const result = validateFilter({ ...validFilter, type: '' });
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Filter type is required');
  });
  
  it('should return error when list is empty', () => {
    const result = validateFilter({ ...validFilter, list: [] });
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Filter list cannot be empty');
  });
  
  it('should return multiple errors when multiple issues exist', () => {
    const result = validateFilter({ type: '', list: [] });
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(2);
  });
});
```

---

## Mocking Strategy

### Mocking Decision Tree

```mermaid
graph TD
    A[Need to Mock?] --> B{What to Mock?}
    B -->|Child Component| C[Mock Component]
    B -->|External Library| D[Mock Module]
    B -->|API Call| E[Mock fetch/axios]
    B -->|Redux Store| F[Mock Store]
    B -->|Context| G[Mock Provider]
    B -->|Utility Function| H[Mock Function]
    
    C --> I[Use React.createElement]
    D --> J[Use jest.mock]
    E --> K[Mock global.fetch]
    F --> L[Spy on store.getState]
    G --> M[Create Mock Provider]
    H --> N[Use jest.fn]
```

### Pattern 1: Mocking Child Components

```typescript
// ❌ BAD: Using JSX in mocks (causes initialization errors)
jest.mock('./ChildComponent', () => ({
  default: () => <div>Mock</div>,
}));

// ✅ GOOD: Using React.createElement
jest.mock('./ChildComponent', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) => React.createElement('div', {
      'data-testid': 'mock-child',
      'data-props': JSON.stringify(props),
    }, 'Mock Child'),
  };
});

// ✅ BETTER: Verify props passed to mock
it('should pass correct props to child component', () => {
  const { container } = renderComponent();
  const mockChild = container.querySelector('[data-testid="mock-child"]');
  const props = JSON.parse(mockChild?.getAttribute('data-props') || '{}');
  
  expect(props.title).toBe('Expected Title');
});
```

### Pattern 2: Mocking External Libraries

```typescript
// Mock Adobe React Spectrum SearchField
jest.mock('@adobe/react-spectrum', () => {
  const React = require('react');
  return {
    SearchField: (props: any) => React.createElement('input', {
      type: 'search',
      'data-testid': 'search-field',
      value: props.value,
      onChange: (e: any) => props.onChange?.(e.target.value),
      onClear: props.onClear,
    }),
  };
});

// Mock translation library
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
  GetTranslationReplaced: jest.fn((key: string, replacements: any) => 
    `${key} ${JSON.stringify(replacements)}`
  ),
}));
```

### Pattern 3: Mocking Redux Store

```typescript
import store from '../../../../store/APIStore';

describe('Component with Redux', () => {
  beforeEach(() => {
    // Spy on getState method
    jest.spyOn(store, 'getState').mockReturnValue({
      catalog: {
        filterState: {
          showFilterLists: 'ALL',
          loTypes: {
            type: 'loTypes',
            list: [
              { label: 'Course', value: 'course', checked: false },
            ],
          },
          // ... other filter states
        },
      },
      account: {
        allowPrice: true,
        primeApiURL: 'https://api.example.com',
      },
    });
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  it('should read from store', () => {
    const { container } = renderComponent();
    // Component should use store state
  });
});
```

### Pattern 4: Mocking Dispatch Actions

```typescript
// Mock useDispatch hook
const mockDispatch = jest.fn();

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => mockDispatch,
}));

// Mock action creators
jest.mock('../../../store/actions/catalogActions', () => ({
  updateFilterList: jest.fn((payload) => ({
    type: 'UPDATE_FILTER_LIST',
    payload,
  })),
  resetFilterList: jest.fn((filterType) => ({
    type: 'RESET_FILTER_LIST',
    payload: { filterType },
  })),
}));

describe('Dispatch Actions', () => {
  it('should dispatch action when button is clicked', () => {
    const { container } = renderComponent();
    const button = container.querySelector('button');
    
    fireEvent.click(button!);
    
    expect(mockDispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'UPDATE_FILTER_LIST',
      })
    );
  });
});
```

### Pattern 5: Mocking Utility Functions

```typescript
// Mock entire module
jest.mock('../../../utils/global', () => ({
  getALMObject: jest.fn(() => ({
    isPrimeUserLoggedIn: () => true,
    getCommerceInfo: () => ({ allowPrice: true }),
  })),
  getQueryParamsFromUrl: jest.fn(() => ({})),
  updateUrlWithParams: jest.fn(),
  getALMConfig: jest.fn(() => ({ locale: 'en-US' })),
}));

// Mock specific functions
import * as globalUtils from '../../../utils/global';

describe('With mocked utilities', () => {
  beforeEach(() => {
    jest.spyOn(globalUtils, 'getALMObject').mockReturnValue({
      isPrimeUserLoggedIn: () => true,
    });
  });
  
  it('should use mocked utility', () => {
    renderComponent();
    expect(globalUtils.getALMObject).toHaveBeenCalled();
  });
});
```

### Pattern 6: Mocking SVG Icons

```typescript
// Mock all SVG imports
jest.mock('../../../icons/FilterIcon.svg', () => 'filter-icon.svg');
jest.mock('../../../icons/CloseIcon.svg', () => 'close-icon.svg');
jest.mock('../../../icons/SearchIcon.svg', () => 'search-icon.svg');

// Alternative: Mock all SVGs at once
jest.mock('../../../icons', () => ({
  FilterIcon: 'filter-icon.svg',
  CloseIcon: 'close-icon.svg',
  SearchIcon: 'search-icon.svg',
}));
```

### Pattern 7: Mocking Context Providers

```typescript
// Create custom provider wrapper
const withDeviceProvider = (Component: React.FC, props: any, deviceType = 'desktop') => {
  const screenWidth = deviceType === 'mobile' ? 500 : deviceType === 'tablet' ? 800 : 1200;
  
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: screenWidth,
  });
  
  const WrappedWithDevice = () => (
    <DeviceTypeProvider>
      <Component {...props} />
    </DeviceTypeProvider>
  );
  
  return withProviders(WrappedWithDevice, {});
};

// Use in tests
it('should render mobile view', () => {
  const WrappedComponent = withDeviceProvider(ComponentToTest, defaultProps, 'mobile');
  const { container } = render(<WrappedComponent />);
  
  expect(container.querySelector('.mobile-view')).toBeInTheDocument();
});
```

### Pattern 8: Mocking Async Functions

```typescript
describe('Async Function Mocking', () => {
  it('should mock successful API call', async () => {
    const mockFetchData = jest.fn().mockResolvedValue({
      data: [{ id: 1, name: 'Test' }],
    });
    
    renderComponent({ fetchData: mockFetchData });
    
    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument();
    });
  });
  
  it('should mock failed API call', async () => {
    const mockFetchData = jest.fn().mockRejectedValue(
      new Error('Network error')
    );
    
    renderComponent({ fetchData: mockFetchData });
    
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
  
  it('should mock delayed response', async () => {
    jest.useFakeTimers();
    
    const mockFetchData = jest.fn(() =>
      new Promise(resolve => 
        setTimeout(() => resolve({ data: 'test' }), 1000)
      )
    );
    
    renderComponent({ fetchData: mockFetchData });
    
    expect(screen.getByTestId('loader')).toBeInTheDocument();
    
    jest.advanceTimersByTime(1000);
    
    await waitFor(() => {
      expect(screen.queryByTestId('loader')).not.toBeInTheDocument();
    });
    
    jest.useRealTimers();
  });
});
```

---

## Best Practices

### 1. Test Independence

```typescript
// ❌ BAD: Tests depend on each other
describe('Counter', () => {
  let counter = 0;
  
  it('should increment counter', () => {
    counter++;
    expect(counter).toBe(1);
  });
  
  it('should increment counter again', () => {
    counter++; // Depends on previous test
    expect(counter).toBe(2); // Fails if tests run in different order
  });
});

// ✅ GOOD: Tests are independent
describe('Counter', () => {
  it('should increment counter from 0 to 1', () => {
    const counter = 0;
    const result = counter + 1;
    expect(result).toBe(1);
  });
  
  it('should increment counter from 5 to 6', () => {
    const counter = 5;
    const result = counter + 1;
    expect(result).toBe(6);
  });
});
```

### 2. Descriptive Test Names

```typescript
// ❌ BAD: Vague test names
it('works', () => { /* ... */ });
it('test 1', () => { /* ... */ });
it('renders', () => { /* ... */ });

// ✅ GOOD: Descriptive test names
it('should render filter list with 3 items when valid filter is provided', () => {
  /* ... */
});

it('should call updateFilters with correct payload when checkbox is clicked', () => {
  /* ... */
});

it('should display "No results found" message when search returns empty results', () => {
  /* ... */
});
```

### 3. Arrange-Act-Assert Pattern

```typescript
it('should update filter when checkbox is clicked', () => {
  // Arrange: Set up test data and environment
  const mockUpdateFilters = jest.fn();
  const filter = {
    type: 'loTypes',
    list: [{ label: 'Course', value: 'course', checked: false }],
  };
  const { container } = renderComponent({ filter, updateFilters: mockUpdateFilters });
  
  // Act: Perform the action being tested
  const checkbox = container.querySelector('input[type="checkbox"]');
  fireEvent.click(checkbox!);
  
  // Assert: Verify the expected outcome
  expect(mockUpdateFilters).toHaveBeenCalledWith({
    type: 'loTypes',
    value: 'course',
    checked: true,
  });
});
```

### 4. Test One Thing at a Time

```typescript
// ❌ BAD: Testing multiple things
it('should handle user interactions', () => {
  const { container } = renderComponent();
  
  // Testing rendering
  expect(container.querySelector('button')).toBeInTheDocument();
  
  // Testing click
  fireEvent.click(container.querySelector('button')!);
  expect(mockFn).toHaveBeenCalled();
  
  // Testing input
  const input = container.querySelector('input');
  fireEvent.change(input!, { target: { value: 'test' } });
  expect(input).toHaveValue('test');
  
  // Too many things in one test!
});

// ✅ GOOD: Separate tests for each concept
describe('Button interactions', () => {
  it('should render button', () => {
    const { container } = renderComponent();
    expect(container.querySelector('button')).toBeInTheDocument();
  });
  
  it('should call handler when button is clicked', () => {
    const { container } = renderComponent();
    fireEvent.click(container.querySelector('button')!);
    expect(mockFn).toHaveBeenCalled();
  });
});

describe('Input interactions', () => {
  it('should update value when user types', () => {
    const { container } = renderComponent();
    const input = container.querySelector('input');
    fireEvent.change(input!, { target: { value: 'test' } });
    expect(input).toHaveValue('test');
  });
});
```

### 5. Avoid Testing Implementation Details

```typescript
// ❌ BAD: Testing internal state variable names
it('should update internalCounter state', () => {
  const { container } = renderComponent();
  // Accessing internal state directly
  expect(container.instance().state.internalCounter).toBe(0);
});

// ✅ GOOD: Testing observable behavior
it('should display count of 0 initially', () => {
  renderComponent();
  expect(screen.getByText('Count: 0')).toBeInTheDocument();
});

it('should display count of 1 after click', () => {
  const { container } = renderComponent();
  fireEvent.click(container.querySelector('button')!);
  expect(screen.getByText('Count: 1')).toBeInTheDocument();
});
```

### 6. Use Data-Driven Tests

```typescript
// ✅ GOOD: Test multiple cases with same logic
describe('formatPrice', () => {
  const testCases = [
    { input: 0, expected: '$0.00' },
    { input: 10, expected: '$10.00' },
    { input: 10.5, expected: '$10.50' },
    { input: 1000, expected: '$1,000.00' },
    { input: -10, expected: '-$10.00' },
  ];
  
  testCases.forEach(({ input, expected }) => {
    it(`should format ${input} as ${expected}`, () => {
      expect(formatPrice(input)).toBe(expected);
    });
  });
});
```

### 7. Clean Up After Tests

```typescript
describe('Component with side effects', () => {
  let originalFetch: typeof global.fetch;
  
  beforeAll(() => {
    originalFetch = global.fetch;
  });
  
  beforeEach(() => {
    global.fetch = jest.fn();
    jest.clearAllMocks();
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  afterAll(() => {
    global.fetch = originalFetch;
  });
  
  // Tests...
});
```

### 8. Use Appropriate Queries

```typescript
// Query Priority (from React Testing Library)

// ✅ Prefer accessible queries (what users see)
screen.getByRole('button', { name: /submit/i });
screen.getByLabelText('Email address');
screen.getByPlaceholderText('Enter your name');
screen.getByText('Hello World');

// ⚠️ Use test IDs only when necessary
screen.getByTestId('custom-element');
container.querySelector('[data-automationid="element"]');

// ❌ Avoid these (implementation details)
container.querySelector('.className');
container.querySelector('#id');
```

### 9. Test Error Boundaries

```typescript
describe('Error Handling', () => {
  // Suppress console.error for error boundary tests
  const originalError = console.error;
  beforeAll(() => {
    console.error = jest.fn();
  });
  
  afterAll(() => {
    console.error = originalError;
  });
  
  it('should display error boundary when component throws', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };
    
    const { container } = render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );
    
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
  });
});
```

### 10. Test Loading States

```typescript
describe('Loading States', () => {
  it('should show loader initially', () => {
    renderComponent({ isLoading: true });
    expect(screen.getByTestId('alm-loader')).toBeInTheDocument();
  });
  
  it('should hide content while loading', () => {
    const { container } = renderComponent({ isLoading: true });
    expect(container.querySelector('[data-automationid="content"]')).not.toBeInTheDocument();
  });
  
  it('should show content when loading completes', async () => {
    const { rerender } = renderComponent({ isLoading: true });
    
    const WrappedComponent = withProviders(ComponentToTest, { isLoading: false });
    rerender(<WrappedComponent />);
    
    expect(screen.queryByTestId('alm-loader')).not.toBeInTheDocument();
    expect(screen.getByTestId('content')).toBeInTheDocument();
  });
});
```

---

## Common Pitfalls and Solutions

### Pitfall 1: Module Mocking Issues

**Problem:**
```typescript
// ❌ This doesn't work
jest.mock('./ChildComponent');

// Component still renders actual implementation
```

**Solution:**
```typescript
// ✅ Provide mock implementation
jest.mock('./ChildComponent', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { 'data-testid': 'mock' }),
  };
});
```

### Pitfall 2: Missing Provider Wrappers

**Problem:**
```typescript
// ❌ Component needs providers but test doesn't include them
const { container } = render(<ComponentNeedingRedux />);
// Error: Could not find "store" in the context
```

**Solution:**
```typescript
// ✅ Use withProviders helper
const WrappedComponent = withProviders(ComponentNeedingRedux, {});
const { container } = render(<WrappedComponent />);
```

### Pitfall 3: Not Mocking getALMConfig

**Problem:**
```typescript
// ❌ Store initialization fails
// Error: getALMConfig is not defined
```

**Solution:**
```typescript
// ✅ Mock getALMConfig before tests
jest.mock('../../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({ locale: 'en-US' })),
  getALMObject: jest.fn(() => ({})),
  // ... other utilities
}));
```

### Pitfall 4: Async Testing Without Waiting

**Problem:**
```typescript
// ❌ Test fails because data hasn't loaded yet
it('should display data', () => {
  renderComponent();
  expect(screen.getByText('Data')).toBeInTheDocument();
  // Error: Unable to find element
});
```

**Solution:**
```typescript
// ✅ Wait for async operations
it('should display data', async () => {
  renderComponent();
  
  await waitFor(() => {
    expect(screen.getByText('Data')).toBeInTheDocument();
  });
});

// Or use findBy queries (includes waiting)
it('should display data', async () => {
  renderComponent();
  expect(await screen.findByText('Data')).toBeInTheDocument();
});
```

### Pitfall 5: Not Cleaning Up Mocks

**Problem:**
```typescript
// ❌ Mocks from one test affect others
describe('Tests', () => {
  it('test 1', () => {
    jest.spyOn(store, 'getState').mockReturnValue({ /* ... */ });
    // ...
  });
  
  it('test 2', () => {
    // Still uses mock from test 1!
  });
});
```

**Solution:**
```typescript
// ✅ Clean up after each test
describe('Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  it('test 1', () => {
    jest.spyOn(store, 'getState').mockReturnValue({ /* ... */ });
    // ...
  });
  
  it('test 2', () => {
    // Clean slate
  });
});
```

### Pitfall 6: Using JSX in Module Mocks

**Problem:**
```typescript
// ❌ JSX causes module initialization errors
jest.mock('./Component', () => ({
  default: () => <div>Mock</div>,
}));
// Error: React is not defined
```

**Solution:**
```typescript
// ✅ Use React.createElement
jest.mock('./Component', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', null, 'Mock'),
  };
});
```

### Pitfall 7: Missing SVG Icon Mocks

**Problem:**
```typescript
// ❌ SVG imports fail in tests
import FilterIcon from './icons/filter.svg';
// Error: Unexpected token '<'
```

**Solution:**
```typescript
// ✅ Mock SVG files (add to jest config or mock individually)
// In jest.config.js:
moduleNameMapper: {
  '\\.(svg|png|jpg)$': '<rootDir>/config/jest/fileTransform.js',
}

// Or mock individually:
jest.mock('./icons/filter.svg', () => 'filter-icon.svg');
```

### Pitfall 8: Not Mocking Store.getState

**Problem:**
```typescript
// ❌ Component tries to read from actual store
const { container } = renderComponent();
// Component gets undefined from store
```

**Solution:**
```typescript
// ✅ Mock store.getState in beforeEach
beforeEach(() => {
  jest.spyOn(store, 'getState').mockReturnValue({
    catalog: {
      filterState: { /* complete state */ },
    },
  });
});
```

### Pitfall 9: Incorrect Test File Location

**Problem:**
```typescript
// ❌ Wrong location
src/almLib/components/MyComponent/MyComponent.spec.tsx

// Test won't be found or may cause import issues
```

**Solution:**
```typescript
// ✅ Correct location
src/almLib/tests/components/MyComponent/MyComponent.spec.tsx
```

### Pitfall 10: Testing Library Query Mistakes

**Problem:**
```typescript
// ❌ Using wrong query type
const element = screen.getByText('Optional Text');
// Throws error if text doesn't exist
```

**Solution:**
```typescript
// ✅ Use queryBy for elements that might not exist
const element = screen.queryByText('Optional Text');
expect(element).not.toBeInTheDocument();

// Use findBy for async elements
const element = await screen.findByText('Async Text');

// Use getBy for elements that should exist
const element = screen.getByText('Required Text');
```

---

## Running and Debugging Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run specific test file
npm test -- PrimeCatalogFilters.spec.tsx

# Run tests in specific directory
npm test -- src/almLib/tests/components/

# Run tests matching pattern
npm test -- --testNamePattern="should render"

# Run tests without watch mode
npm test -- --watchAll=false

# Run single test file without watch
npm test -- PrimeCatalogFilters.spec.tsx --watchAll=false
```

### Watch Mode Options

```bash
# Run in watch mode (default)
npm test

# Watch mode options (press key in terminal):
# a - run all tests
# f - run only failed tests
# p - filter by filename pattern
# t - filter by test name pattern
# q - quit watch mode
# Enter - trigger test run
```

### Coverage Reports

```bash
# Run tests with coverage
npm test -- --coverage --watchAll=false

# Run coverage for specific file
npm test -- PrimeCatalogFilters.spec.tsx --coverage --watchAll=false

# Generate HTML coverage report
npm test -- --coverage --coverageReporters=html --watchAll=false

# View coverage report (opens in browser)
open coverage/index.html
```

### Debugging Tests

#### 1. Use `screen.debug()`

```typescript
it('should render component', () => {
  const { container } = renderComponent();
  
  // Print entire DOM
  screen.debug();
  
  // Print specific element
  screen.debug(container.querySelector('.filter-item'));
  
  // Print with size limit
  screen.debug(undefined, 20000); // 20KB
});
```

#### 2. Use `console.log` for Variables

```typescript
it('should call function with correct args', () => {
  const mockFn = jest.fn();
  const { container } = renderComponent({ onClick: mockFn });
  
  fireEvent.click(container.querySelector('button')!);
  
  // Debug what was called
  console.log('mockFn calls:', mockFn.mock.calls);
  console.log('mockFn call count:', mockFn.mock.calls.length);
  console.log('First call args:', mockFn.mock.calls[0]);
});
```

#### 3. Use Chrome DevTools

```bash
# Run tests in debug mode
node --inspect-brk node_modules/.bin/jest --runInBand

# Then open Chrome and navigate to:
chrome://inspect

# Click "inspect" on the target
# Set breakpoints in DevTools
# Step through test execution
```

#### 4. Use VS Code Debugger

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Jest Debug",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": [
        "--runInBand",
        "--no-cache",
        "${file}"
      ],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

#### 5. Isolate Failing Tests

```typescript
// Run only this test
it.only('should test specific behavior', () => {
  // ...
});

// Skip this test
it.skip('should test something else', () => {
  // ...
});

// Run only this describe block
describe.only('Specific feature', () => {
  // ...
});
```

### Troubleshooting Common Errors

#### Error: "Cannot find module"

```bash
# Solution: Check module path
# Make sure mock path matches actual import path
jest.mock('../../../components/Component', () => { /* ... */ });
```

#### Error: "getState is not a function"

```typescript
// Solution: Mock store.getState
beforeEach(() => {
  jest.spyOn(store, 'getState').mockReturnValue({
    catalog: { /* ... */ },
  });
});
```

#### Error: "Cannot read property 'click' of null"

```typescript
// Solution: Verify element exists before clicking
const button = container.querySelector('button');
expect(button).toBeInTheDocument(); // Verify first
fireEvent.click(button!);
```

#### Error: "Test timeout"

```typescript
// Solution: Increase timeout for slow tests
jest.setTimeout(10000); // 10 seconds

// Or for specific test:
it('slow test', async () => {
  // test code
}, 10000); // 10 second timeout
```

### Performance Optimization

```bash
# Run tests in parallel with max workers
npm test -- --maxWorkers=4

# Run tests in single thread (for debugging)
npm test -- --maxWorkers=1

# Clear cache before running
npm test -- --clearCache

# Run with no cache
npm test -- --no-cache
```

---

## Real-World Examples

### Example 1: Simple Component

**Component: PrimeButton.tsx**

```typescript
interface PrimeButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export const PrimeButton: React.FC<PrimeButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  disabled = false,
}) => {
  return (
    <button
      className={`prime-button prime-button--${variant}`}
      onClick={onClick}
      disabled={disabled}
      data-automationid="prime-button"
    >
      {label}
    </button>
  );
};
```

**Test: PrimeButton.spec.tsx**

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import { PrimeButton } from '../../../components/Common/PrimeButton';

describe('PrimeButton', () => {
  const mockOnClick = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Rendering', () => {
    it('should render with label', () => {
      render(<PrimeButton label="Click Me" onClick={mockOnClick} />);
      expect(screen.getByText('Click Me')).toBeInTheDocument();
    });
    
    it('should render with primary variant by default', () => {
      const { container } = render(
        <PrimeButton label="Button" onClick={mockOnClick} />
      );
      const button = container.querySelector('[data-automationid="prime-button"]');
      expect(button).toHaveClass('prime-button--primary');
    });
    
    it('should render with secondary variant when specified', () => {
      const { container } = render(
        <PrimeButton label="Button" onClick={mockOnClick} variant="secondary" />
      );
      const button = container.querySelector('[data-automationid="prime-button"]');
      expect(button).toHaveClass('prime-button--secondary');
    });
    
    it('should render disabled button', () => {
      render(<PrimeButton label="Button" onClick={mockOnClick} disabled />);
      expect(screen.getByRole('button')).toBeDisabled();
    });
  });
  
  describe('Interactions', () => {
    it('should call onClick when clicked', () => {
      render(<PrimeButton label="Click Me" onClick={mockOnClick} />);
      fireEvent.click(screen.getByRole('button'));
      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });
    
    it('should not call onClick when disabled', () => {
      render(<PrimeButton label="Button" onClick={mockOnClick} disabled />);
      fireEvent.click(screen.getByRole('button'));
      expect(mockOnClick).not.toHaveBeenCalled();
    });
  });
});
```

### Example 2: Component with Context

**Component: FilterCounter.tsx**

```typescript
import { useDeviceType } from '../../hooks/useDeviceType';

interface FilterCounterProps {
  count: number;
  onClear: () => void;
}

export const FilterCounter: React.FC<FilterCounterProps> = ({ count, onClear }) => {
  const { isMobile } = useDeviceType();
  
  if (count === 0) return null;
  
  return (
    <div className="filter-counter">
      <span>{count} {isMobile ? 'filters' : 'filters applied'}</span>
      <button onClick={onClear}>Clear</button>
    </div>
  );
};
```

**Test: FilterCounter.spec.tsx**

```typescript
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import { FilterCounter } from '../../../components/Filters/FilterCounter';
import { DeviceTypeProvider } from '../../../contextProviders/DeviceContextProvider';

const renderWithDevice = (component: React.ReactElement, deviceType: 'mobile' | 'desktop' = 'desktop') => {
  const width = deviceType === 'mobile' ? 500 : 1200;
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  
  return render(
    <DeviceTypeProvider>
      {component}
    </DeviceTypeProvider>
  );
};

describe('FilterCounter', () => {
  const mockOnClear = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  describe('Rendering', () => {
    it('should not render when count is 0', () => {
      const { container } = renderWithDevice(
        <FilterCounter count={0} onClear={mockOnClear} />
      );
      expect(container.firstChild).toBeNull();
    });
    
    it('should render when count is greater than 0', () => {
      renderWithDevice(<FilterCounter count={3} onClear={mockOnClear} />);
      expect(screen.getByText(/3 filters applied/)).toBeInTheDocument();
    });
    
    it('should show short text on mobile', () => {
      renderWithDevice(
        <FilterCounter count={3} onClear={mockOnClear} />,
        'mobile'
      );
      expect(screen.getByText('3 filters')).toBeInTheDocument();
      expect(screen.queryByText('applied')).not.toBeInTheDocument();
    });
    
    it('should show full text on desktop', () => {
      renderWithDevice(
        <FilterCounter count={3} onClear={mockOnClear} />,
        'desktop'
      );
      expect(screen.getByText('3 filters applied')).toBeInTheDocument();
    });
  });
  
  describe('Interactions', () => {
    it('should call onClear when clear button is clicked', () => {
      renderWithDevice(<FilterCounter count={3} onClear={mockOnClear} />);
      fireEvent.click(screen.getByText('Clear'));
      expect(mockOnClear).toHaveBeenCalledTimes(1);
    });
  });
});
```

### Example 3: Component with Redux

**Component: FilterList.tsx** (simplified from PrimeCatalogFilterListItem)

```typescript
import { useSelector } from 'react-redux';
import store from '../../../store/APIStore';

interface FilterListProps {
  filterType: string;
  onUpdate: (payload: any) => void;
}

export const FilterList: React.FC<FilterListProps> = ({ filterType, onUpdate }) => {
  const filterState = useSelector((state: any) => state.catalog.filterState);
  const filter = filterState[filterType];
  
  if (!filter || !filter.list) return null;
  
  return (
    <ul>
      {filter.list.map((item: any) => (
        <li key={item.value}>
          <input
            type="checkbox"
            checked={item.checked}
            onChange={() => onUpdate({ type: filterType, value: item.value })}
          />
          <label>{item.label}</label>
        </li>
      ))}
    </ul>
  );
};
```

**Test: FilterList.spec.tsx**

```typescript
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import { FilterList } from '../../../components/Filters/FilterList';
import { withProviders } from '../../common/hoc';
import store from '../../../../store/APIStore';

describe('FilterList', () => {
  const mockOnUpdate = jest.fn();
  
  const mockFilterState = {
    loTypes: {
      list: [
        { label: 'Course', value: 'course', checked: false },
        { label: 'Program', value: 'program', checked: true },
      ],
    },
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(store, 'getState').mockReturnValue({
      catalog: {
        filterState: mockFilterState,
      },
    });
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  const renderComponent = (props: any) => {
    const WrappedComponent = withProviders(FilterList, props);
    return render(<WrappedComponent />);
  };
  
  describe('Rendering', () => {
    it('should render filter list from Redux store', () => {
      const { container } = renderComponent({
        filterType: 'loTypes',
        onUpdate: mockOnUpdate,
      });
      
      expect(container.querySelectorAll('li')).toHaveLength(2);
    });
    
    it('should render null when filter does not exist', () => {
      const { container } = renderComponent({
        filterType: 'nonexistent',
        onUpdate: mockOnUpdate,
      });
      
      expect(container.firstChild).toBeNull();
    });
    
    it('should render checkboxes with correct checked state', () => {
      const { container } = renderComponent({
        filterType: 'loTypes',
        onUpdate: mockOnUpdate,
      });
      
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes[0]).not.toBeChecked(); // Course
      expect(checkboxes[1]).toBeChecked(); // Program
    });
  });
  
  describe('Interactions', () => {
    it('should call onUpdate when checkbox is clicked', () => {
      const { container } = renderComponent({
        filterType: 'loTypes',
        onUpdate: mockOnUpdate,
      });
      
      const firstCheckbox = container.querySelector('input[type="checkbox"]');
      fireEvent.click(firstCheckbox!);
      
      expect(mockOnUpdate).toHaveBeenCalledWith({
        type: 'loTypes',
        value: 'course',
      });
    });
  });
});
```

### Example 4: Custom Hook

**Hook: useFilterState.ts**

```typescript
import { useState, useEffect } from 'react';

interface Filter {
  type: string;
  list: any[];
  isLoading: boolean;
}

export const useFilterState = (initialFilters: Filter[] = []) => {
  const [filters, setFilters] = useState<Filter[]>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  
  const updateFilter = (type: string, updates: Partial<Filter>) => {
    setFilters(prev =>
      prev.map(filter =>
        filter.type === type ? { ...filter, ...updates } : filter
      )
    );
  };
  
  const resetFilters = () => {
    setFilters(initialFilters);
  };
  
  useEffect(() => {
    // Cleanup function
    return () => {
      setFilters([]);
    };
  }, []);
  
  return {
    filters,
    isLoading,
    updateFilter,
    resetFilters,
  };
};
```

**Test: useFilterState.spec.ts**

```typescript
import { renderHook, act } from '@testing-library/react';
import { useFilterState } from '../../../hooks/useFilterState';

describe('useFilterState', () => {
  const initialFilters = [
    { type: 'loTypes', list: [], isLoading: false },
    { type: 'catalogs', list: [], isLoading: false },
  ];
  
  describe('Initialization', () => {
    it('should initialize with provided filters', () => {
      const { result } = renderHook(() => useFilterState(initialFilters));
      
      expect(result.current.filters).toEqual(initialFilters);
      expect(result.current.isLoading).toBe(false);
    });
    
    it('should initialize with empty array when no filters provided', () => {
      const { result } = renderHook(() => useFilterState());
      
      expect(result.current.filters).toEqual([]);
    });
  });
  
  describe('updateFilter', () => {
    it('should update specific filter', () => {
      const { result } = renderHook(() => useFilterState(initialFilters));
      
      act(() => {
        result.current.updateFilter('loTypes', { isLoading: true });
      });
      
      expect(result.current.filters[0].isLoading).toBe(true);
      expect(result.current.filters[1].isLoading).toBe(false);
    });
    
    it('should not affect other filters', () => {
      const { result } = renderHook(() => useFilterState(initialFilters));
      
      act(() => {
        result.current.updateFilter('loTypes', {
          list: [{ value: 'course', label: 'Course' }],
        });
      });
      
      expect(result.current.filters[0].list).toHaveLength(1);
      expect(result.current.filters[1].list).toHaveLength(0);
    });
  });
  
  describe('resetFilters', () => {
    it('should reset filters to initial state', () => {
      const { result } = renderHook(() => useFilterState(initialFilters));
      
      // Modify filters
      act(() => {
        result.current.updateFilter('loTypes', { isLoading: true });
      });
      
      expect(result.current.filters[0].isLoading).toBe(true);
      
      // Reset
      act(() => {
        result.current.resetFilters();
      });
      
      expect(result.current.filters).toEqual(initialFilters);
    });
  });
  
  describe('Cleanup', () => {
    it('should cleanup on unmount', () => {
      const { result, unmount } = renderHook(() => useFilterState(initialFilters));
      
      expect(result.current.filters).toHaveLength(2);
      
      unmount();
      
      // Hook cleanup runs, filters should be cleared internally
      // (This is more about ensuring no errors occur)
    });
  });
});
```

### Example 5: Utility Function

**Utility: filters.ts**

```typescript
export interface FilterItem {
  label: string;
  value: string;
  checked: boolean;
}

export const getSelectedFilters = (filters: FilterItem[]): string[] => {
  return filters.filter(f => f.checked).map(f => f.value);
};

export const hasSelectedFilters = (filters: FilterItem[]): boolean => {
  return filters.some(f => f.checked);
};

export const toggleFilter = (
  filters: FilterItem[],
  value: string
): FilterItem[] => {
  return filters.map(filter =>
    filter.value === value
      ? { ...filter, checked: !filter.checked }
      : filter
  );
};
```

**Test: filters.spec.ts**

```typescript
import {
  getSelectedFilters,
  hasSelectedFilters,
  toggleFilter,
  FilterItem,
} from '../../../utils/filters';

describe('Filter Utilities', () => {
  const mockFilters: FilterItem[] = [
    { label: 'Course', value: 'course', checked: true },
    { label: 'Program', value: 'program', checked: false },
    { label: 'Certification', value: 'certification', checked: true },
  ];
  
  describe('getSelectedFilters', () => {
    it('should return values of checked filters', () => {
      const result = getSelectedFilters(mockFilters);
      expect(result).toEqual(['course', 'certification']);
    });
    
    it('should return empty array when no filters are checked', () => {
      const filters = mockFilters.map(f => ({ ...f, checked: false }));
      const result = getSelectedFilters(filters);
      expect(result).toEqual([]);
    });
    
    it('should return all values when all filters are checked', () => {
      const filters = mockFilters.map(f => ({ ...f, checked: true }));
      const result = getSelectedFilters(filters);
      expect(result).toHaveLength(3);
    });
    
    it('should handle empty array', () => {
      const result = getSelectedFilters([]);
      expect(result).toEqual([]);
    });
  });
  
  describe('hasSelectedFilters', () => {
    it('should return true when filters are selected', () => {
      expect(hasSelectedFilters(mockFilters)).toBe(true);
    });
    
    it('should return false when no filters are selected', () => {
      const filters = mockFilters.map(f => ({ ...f, checked: false }));
      expect(hasSelectedFilters(filters)).toBe(false);
    });
    
    it('should return false for empty array', () => {
      expect(hasSelectedFilters([])).toBe(false);
    });
  });
  
  describe('toggleFilter', () => {
    it('should toggle checked state of matching filter', () => {
      const result = toggleFilter(mockFilters, 'program');
      
      const programFilter = result.find(f => f.value === 'program');
      expect(programFilter?.checked).toBe(true);
    });
    
    it('should not modify other filters', () => {
      const result = toggleFilter(mockFilters, 'program');
      
      expect(result.find(f => f.value === 'course')?.checked).toBe(true);
      expect(result.find(f => f.value === 'certification')?.checked).toBe(true);
    });
    
    it('should handle toggling from true to false', () => {
      const result = toggleFilter(mockFilters, 'course');
      
      const courseFilter = result.find(f => f.value === 'course');
      expect(courseFilter?.checked).toBe(false);
    });
    
    it('should return unchanged array when value not found', () => {
      const result = toggleFilter(mockFilters, 'nonexistent');
      expect(result).toEqual(mockFilters);
    });
    
    it('should not mutate original array', () => {
      const original = [...mockFilters];
      toggleFilter(mockFilters, 'program');
      
      expect(mockFilters).toEqual(original);
    });
  });
});
```

---

## Checklists

### Pre-Implementation Checklist

Before writing tests:

- [ ] Understand the component/function's purpose
- [ ] Identify all dependencies (props, context, Redux, etc.)
- [ ] List all user interactions
- [ ] Identify edge cases
- [ ] Review similar tests in codebase
- [ ] Ensure test file location follows conventions
- [ ] Verify required test utilities are available

### Test Coverage Checklist

For each component/function:

#### Components

- [ ] Renders without crashing
- [ ] Renders with required props
- [ ] Handles optional props correctly
- [ ] Shows/hides based on conditional logic
- [ ] Handles loading states
- [ ] Handles error states
- [ ] Handles empty data states
- [ ] User interactions trigger correct callbacks
- [ ] Redux actions are dispatched correctly
- [ ] Context values are used correctly
- [ ] Responsive behavior (mobile/tablet/desktop)
- [ ] Accessibility attributes present
- [ ] Keyboard navigation works
- [ ] Edge cases handled

#### Hooks

- [ ] Returns correct initial values
- [ ] State updates correctly
- [ ] Side effects execute as expected
- [ ] Cleanup functions run on unmount
- [ ] Dependencies trigger re-execution
- [ ] Error handling works
- [ ] Edge cases handled

#### Utilities

- [ ] Correct output for valid inputs
- [ ] Handles edge cases (null, undefined, empty)
- [ ] Error handling for invalid inputs
- [ ] Does not mutate inputs (if pure)
- [ ] Async operations resolve/reject correctly

### Code Review Checklist

When reviewing test PRs:

- [ ] Tests are in correct directory (`src/almLib/tests/`)
- [ ] File uses `.spec.tsx` extension
- [ ] All mocks are properly defined
- [ ] Tests use existing test utilities (`withProviders`)
- [ ] Tests are independent (don't rely on order)
- [ ] Test names are descriptive
- [ ] Uses Arrange-Act-Assert pattern
- [ ] No commented-out tests (remove or fix)
- [ ] No `.only` or `.skip` (unless intentional)
- [ ] Cleanup in `afterEach`/`afterAll`
- [ ] Coverage is adequate (>80% for critical code)
- [ ] Tests actually test behavior, not implementation
- [ ] Async operations use proper waiting
- [ ] No console errors/warnings when tests run
- [ ] Tests pass consistently (not flaky)

---

## Quick Reference

### Common Testing Library Queries

```typescript
// Prefer (accessible to users)
screen.getByRole('button', { name: /submit/i })
screen.getByLabelText('Email')
screen.getByPlaceholderText('Enter name')
screen.getByText('Hello')
screen.getByDisplayValue('John')

// OK for specific cases
screen.getByAltText('Avatar')
screen.getByTitle('Close')

// Last resort
screen.getByTestId('custom-element')
container.querySelector('[data-automationid="element"]')

// Async queries
await screen.findByText('Loaded')
await waitFor(() => expect(...).toBeInTheDocument())

// Queries for elements that might not exist
screen.queryByText('Optional')
```

### Common Jest Matchers

```typescript
// Equality
expect(value).toBe(expected)
expect(value).toEqual(expected)
expect(value).toStrictEqual(expected)

// Truthiness
expect(value).toBeTruthy()
expect(value).toBeFalsy()
expect(value).toBeDefined()
expect(value).toBeUndefined()
expect(value).toBeNull()

// Numbers
expect(value).toBeGreaterThan(3)
expect(value).toBeLessThan(5)
expect(value).toBeCloseTo(0.3)

// Strings
expect(value).toMatch(/pattern/)
expect(value).toContain('substring')

// Arrays/Iterables
expect(array).toContain(item)
expect(array).toHaveLength(3)
expect(array).toContainEqual(object)

// Objects
expect(object).toHaveProperty('key')
expect(object).toMatchObject({ key: 'value' })

// Functions
expect(fn).toHaveBeenCalled()
expect(fn).toHaveBeenCalledTimes(2)
expect(fn).toHaveBeenCalledWith(arg1, arg2)
expect(fn).toHaveBeenLastCalledWith(arg)

// DOM (jest-dom)
expect(element).toBeInTheDocument()
expect(element).toBeVisible()
expect(element).toBeDisabled()
expect(element).toHaveClass('className')
expect(element).toHaveAttribute('attr', 'value')
expect(element).toHaveTextContent('text')
expect(element).toHaveFocus()
```

### Test Template

```typescript
/* eslint-disable testing-library/no-node-access */
/**
Copyright 2021 Adobe. All rights reserved.
...
*/

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import ComponentName from '../../../components/Path/ComponentName';
import { withProviders } from '../../common/hoc';

// Mocks
jest.mock('../../../components/ChildComponent', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { 'data-testid': 'mock-child' }),
  };
});

jest.mock('../../../utils/utilities', () => ({
  utilityFunction: jest.fn(() => 'mocked value'),
}));

describe('ComponentName', () => {
  // Setup
  const mockProps = {
    // default props
  };
  
  const renderComponent = (props = {}) => {
    const finalProps = { ...mockProps, ...props };
    const WrappedComponent = withProviders(ComponentName, finalProps);
    return render(<WrappedComponent />);
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  // Tests
  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeInTheDocument();
    });
  });
  
  describe('User Interactions', () => {
    it('should handle click events', () => {
      const mockOnClick = jest.fn();
      const { container } = renderComponent({ onClick: mockOnClick });
      
      fireEvent.click(container.querySelector('button')!);
      
      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle missing props gracefully', () => {
      const { container } = renderComponent({ requiredProp: undefined });
      expect(container.firstChild).toBeNull();
    });
  });
});
```

### Quick Commands Reference

```bash
# Run tests
npm test                                                    # All tests, watch mode
npm test -- ComponentName.spec.tsx                         # Specific file
npm test -- --watchAll=false                               # No watch mode
npm test -- --coverage                                     # With coverage
npm test -- --maxWorkers=1                                 # Single thread
npm test -- --clearCache                                   # Clear cache

# Debug tests
npm test -- --verbose                                      # Verbose output
npm test -- --detectOpenHandles                           # Find async issues
node --inspect-brk node_modules/.bin/jest --runInBand     # Chrome DevTools

# Watch mode commands (press in terminal)
a  # Run all tests
f  # Run only failed tests
p  # Filter by filename
t  # Filter by test name
q  # Quit
```

---

## Conclusion

This guide provides a comprehensive approach to identifying and implementing unit tests in the Adobe Learning Manager Components library. By following these patterns and best practices, you'll create maintainable, reliable tests that serve as both safety nets and documentation for the codebase.

### Key Takeaways

1. **Test behavior, not implementation**: Focus on what users see and interact with
2. **Follow project conventions**: Use `.spec.tsx`, place in `tests/` directory, use `withProviders`
3. **Mock strategically**: Mock child components, external libraries, and side effects
4. **Write readable tests**: Use descriptive names, AAA pattern, one concept per test
5. **Test the important stuff first**: User interactions, error cases, edge cases
6. **Keep tests independent**: Each test should run in isolation
7. **Clean up properly**: Use `beforeEach`/`afterEach` to maintain test isolation

### Additional Resources

- [React Testing Library Documentation](https://testing-library.com/react)
- [Jest Documentation](https://jestjs.io/)
- [Adobe React Spectrum Testing Guide](https://react-spectrum.adobe.com/react-spectrum/testing.html)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

### Getting Help

When stuck:
1. Check existing tests in the codebase for similar patterns
2. Use `screen.debug()` to see what's actually rendering
3. Check the console for helpful error messages
4. Review the "Common Pitfalls" section
5. Ask team members who have written similar tests

---

**Happy Testing! 🎉**

*Last Updated: December 2025*

