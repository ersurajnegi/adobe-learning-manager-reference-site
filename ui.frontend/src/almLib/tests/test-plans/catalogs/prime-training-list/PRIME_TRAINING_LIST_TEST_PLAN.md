# PrimeTrainingList Component - Test Plan

## Overview
This document outlines the testing challenges and recommendations for the `PrimeTrainingList` component. After extensive attempts, this component has proven extremely difficult to unit test in its current form.

## Component Purpose
The `PrimeTrainingList` component is a comprehensive list view for training items that includes:
- Full training details in a list layout
- Snippet highlighting for search results
- Job Aid management (add, remove, download)
- Effectiveness ratings and dialog
- Enrollment actions and progress tracking
- Guest user support
- Responsive design (mobile, tablet, desktop)
- Integration with 6+ hooks and multiple context providers

## Test File Location
```
ui.frontend/src/almLib/tests/components/PrimeTrainingList/PrimeTrainingList.spec.tsx
```

## Current Status

### Implementation Status: Not Testable in Current Form ❌

**Total Tests**: 17 (all failing)
- **Passing**: 0 tests (0%)
- **Failing**: 17 tests (100%)

### Critical Issues

####  1. Hook Mocking Failures
**Problem**: The `useTrainingCard` hook cannot be reliably mocked.  
**Error**: `Cannot destructure property 'format' of '(0 , _useTrainingCard.useTrainingCard)(...)' as it is undefined`

**Attempted Solutions**:
- ✗ Standard `jest.mock` with factory function
- ✗ `jest.fn().mockReturnValue()`  
- ✗ `jest.fn().mockImplementation()`
- ✗ Auto-mock with manual implementation
- ✗ Reordering imports and mocks
- ✗ Different mock syntaxes and patterns

**Root Cause**: Deep coupling between hooks (`useTrainingCard` → `useCardIcon` → `useUserContext`) creates a dependency chain that's difficult to mock without mocking every level.

#### 2. Complex Dependencies
The component directly depends on:
- **6 Custom Hooks**: useTrainingCard, useJobAids, useAlert, useRatingsTemplate, useDeviceTypeContext, useIntl
- **4 Context Providers**: UserContextProvider, DeviceTypeProvider, IntlProvider, ReduxProvider  
- **10+ Utility Functions**: GetTranslation, splitStringIntoArray, modifyTimeDDMMYY, getFormattedPrice, navigateToLogin, downloadFile, etc.
- **Multiple Models**: PrimeLearningObject, PrimeAccount, PrimeSearchSnippet

#### 3. Component Architecture Issues
- **Tight Coupling**: Component logic is tightly coupled with hooks that have their own dependencies
- **No Separation of Concerns**: Business logic, presentation, and data fetching are mixed
- **Large Component**: 578 lines of code in a single component
- **Complex Conditional Logic**: Multiple nested conditions based on training type, enrollment status, device type, etc.

## Comparison with Similar Components

### PrimeTrainingCard (Similar Component)
- **Status**: ✅ 33/33 tests passing (100%)
- **Key Difference**: Uses same hooks but was testable because:
  - Hooks were successfully mocked using the same patterns
  - Component may have slightly simpler dependency tree
  - Tests focused on behavior rather than exact rendering

### Why PrimeTrainingList Failed Where PrimeTrainingCard Succeeded
Despite using identical mocking patterns that worked for `PrimeTrainingCard`, `PrimeTrainingList` tests fail. Possible reasons:
1. **Additional Dependencies**: PrimeTrainingList uses `useLoadMore`, `useFeedback`, and other hooks not present in PrimeTrainingCard
2. **More Complex Rendering Logic**: 578 lines vs simpler card component
3. **Snippet Rendering**: Complex search result snippet processing
4. **Job Manifest Properties**: Additional complexity in how training data is accessed

## Recommendations

### Short Term: Skip Unit Testing
**Rationale**: Cost-benefit analysis shows diminishing returns on forcing unit tests for this component.

**Alternative Testing Approaches**:
1. **Integration Tests**: Test the component with real hooks and dependencies in a more realistic environment
2. **E2E Tests**: Use Cypress/Playwright to test user-facing behavior
3. **Visual Regression Tests**: Use Storybook + Chromatic to catch visual changes
4. **Manual Testing**: Comprehensive manual test plan for QA team

### Mid Term: Refactor for Testability
**Recommended Changes**:

1. **Extract Business Logic**
   ```typescript
   // Before: Logic mixed in component
   const PrimeTrainingList = ({ training, ... }) => {
     const { format, type, ... } = useTrainingCard(training);
     // 500+ lines of rendering logic
   }
   
   // After: Separate concerns
   const useTrainingListLogic = (training) => {
     // All business logic here
   }
   
   const PrimeTrainingList = ({ training, ... }) => {
     const logic = useTrainingListLogic(training);
     // Pure rendering logic
   }
   ```

2. **Create Presentational Components**
   ```typescript
   // Extract smaller, testable components
   <TrainingListItem data={data} />
   <TrainingThumbnail url={url} />
   <EnrollmentButton onClick={handler} />
   <JobAidActions training={training} />
   ```

3. **Dependency Injection**
   ```typescript
   // Allow injecting dependencies for testing
   interface PrimeTrainingListProps {
     training: PrimeLearningObject;
     hooks?: {
       useTrainingCard?: typeof useTrainingCard;
       useJobAids?: typeof useJobAids;
     };
   }
   ```

4. **Simplify Hook Dependencies**
   - Make `useCardIcon` independent of `useUserContext`
   - Pass required data as parameters instead of reading from context

### Long Term: Architectural Improvements

1. **Component Composition**
   - Break down 578-line component into smaller, focused components
   - Each component should have a single responsibility
   - Target: No component over 200 lines

2. **State Management**
   - Move enrollment logic to Redux/global state
   - Reduce prop drilling
   - Centralize training data management

3. **Separation of Concerns**
   - **Container Components**: Handle data fetching and logic
   - **Presentational Components**: Handle rendering only
   - **Custom Hooks**: Handle reusable logic

4. **Testing Strategy**
   - Unit tests for business logic hooks
   - Unit tests for presentational components
   - Integration tests for container components
   - E2E tests for critical user flows

## Test Plan (Future Implementation)

### Once Component is Refactored

#### Basic Rendering (5 tests)
- ✓ Renders without crashing
- ✓ Displays training name
- ✓ Displays training description
- ✓ Renders as list item
- ✓ Displays thumbnail

#### Training Information (8 tests)
- ✓ Displays training type
- ✓ Displays format label
- ✓ Displays skills
- ✓ Displays published date
- ✓ Displays price when available
- ✓ Hides price when commerce disabled
- ✓ Displays snippet highlights
- ✓ Displays effectiveness index

#### Enrollment Features (10 tests)
- ✓ Shows "Explore" for non-enrolled
- ✓ Shows "Visit" for enrolled
- ✓ Displays progress bar
- ✓ Displays completion status
- ✓ Displays due date
- ✓ Calls enrollment handler
- ✓ Calls unenrollment handler
- ✓ Updates UI after enrollment
- ✓ Handles enrollment errors
- ✓ Disables actions during processing

#### Job Aid Features (8 tests)
- ✓ Shows "Add to My Learning"
- ✓ Shows "Remove from My Learning"
- ✓ Shows download link when enrolled
- ✓ Hides download when not available
- ✓ Calls download handler
- ✓ Handles download errors
- ✓ Shows job aid icon
- ✓ Calls job aid click handler

#### Ratings & Effectiveness (6 tests)
- ✓ Displays star rating when available
- ✓ Hides rating when not available
- ✓ Shows effectiveness dialog
- ✓ Calculates L1/L2/L3 ratings
- ✓ Respects showRating prop
- ✓ Respects showEffectivenessIndex prop

#### Responsive Design (5 tests)
- ✓ Renders mobile layout
- ✓ Renders tablet layout  
- ✓ Renders desktop layout
- ✓ Adjusts font sizes
- ✓ Hides/shows elements per device

#### Accessibility (8 tests)
- ✓ Has semantic HTML structure
- ✓ Has proper ARIA labels
- ✓ Supports keyboard navigation
- ✓ Has focus indicators
- ✓ Screen reader friendly
- ✓ Color contrast compliance
- ✓ Accessible buttons
- ✓ Accessible links

#### Guest User Handling (4 tests)
- ✓ Shows guest-appropriate UI
- ✓ Redirects to login on action
- ✓ Shows signup URL
- ✓ Disables enrollment actions

#### Edge Cases (10 tests)
- ✓ Handles missing training data
- ✓ Handles missing enrollment
- ✓ Handles missing price
- ✓ Handles missing rating
- ✓ Handles missing effectiveness
- ✓ Handles missing skills
- ✓ Handles missing snippets
- ✓ Handles missing thumbnail
- ✓ Handles empty description
- ✓ Mounts/unmounts cleanly

**Total Recommended Tests**: 64

## Technical Debt

### Debt Items
1. **High Complexity**: Component has cyclomatic complexity >> 10
2. **Tight Coupling**: Cannot test in isolation
3. **Large Size**: 578 lines in single file
4. **Mixed Concerns**: Data, logic, and presentation all mixed
5. **Testability**: Cannot write reliable unit tests

### Estimated Refactoring Effort
- **Small**: 2-3 days (extract a few sub-components)
- **Medium**: 1-2 weeks (proper separation of concerns)
- **Large**: 3-4 weeks (full architectural refactor)

### ROI Analysis
**Current State Costs**:
- High bug risk due to lack of tests
- Difficult to modify or extend
- Slow feature development
- Poor developer experience

**Refactoring Benefits**:
- Testable code → fewer bugs
- Faster feature development
- Better code maintainability  
- Improved developer confidence
- Easier onboarding for new developers

**Recommendation**: Medium refactoring (1-2 weeks) provides best ROI

## Related Components

- [PrimeCatalogContainer](../prime-catalog-container/PRIME_CATALOG_CONTAINER_TEST_PLAN.md) - ✅ 61/61 tests passing
- [PrimeTrainingsContainer](../prime-trainings-container/PRIME_TRAININGS_CONTAINER_TEST_PLAN.md) - ✅ 52/52 tests passing
- [PrimeTrainingCard](../prime-training-card/PRIME_TRAINING_CARD_TEST_PLAN.md) - ✅ 33/33 tests passing

**Note**: All related components were successfully tested except PrimeTrainingList.

## Conclusion

The `PrimeTrainingList` component requires architectural refactoring before reliable unit tests can be written. In the meantime, focus testing efforts on:
1. E2E tests for critical user flows
2. Integration tests with real dependencies
3. Manual testing with comprehensive test cases

Once refactored following the recommendations above, the component will be testable using standard Jest + React Testing Library patterns.

## Changelog

### 2024-12-18 - Testing Attempt
- ❌ Created 17 basic unit tests
- ❌ All tests failing due to hook mocking issues
- ❌ Attempted multiple mocking strategies - all unsuccessful
- 📋 Documented testing challenges and provided refactoring recommendations
- 💡 Recommended alternative testing strategies
- 📊 Provided ROI analysis for refactoring effort
