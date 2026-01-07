# PrimeFeedbackDialog - Testing Analysis

## Overview
**Status**: ⚠️ **COMPLEX - Testing Challenges**

## Component Details
- **File**: `src/almLib/components/ALMFeedback/PrimeFeedbackDialog.tsx`
- **Lines of Code**: 433
- **Complexity**: **VERY HIGH**
- **Purpose**: Modal dialog for collecting L1 (Level 1) feedback after course/program completion

## Component Complexity Factors

### 1. **Multiple Hook Dependencies** (10+ hooks)
- `useIntl` - Internationalization
- `useAccount` - Account settings
- `useNotifications` - Notification management
- `useDeviceTypeContext` - Mobile/desktop detection
- `useDispatch` (Redux) - State management
- `useState` (8 instances) - Local state
- `useEffect` - Lifecycle management
- `useMemo` - Memoization
- `useRef` - DOM references

### 2. **Complex Data Flow**
- Parent LO vs Child LO logic
- Course vs Learning Program handling
- Enrollment hierarchy traversal
- Instance vs enrollment relationships

### 3. **Direct DOM Manipulation**
- Uses `document.getElementById` to read form values
- Reads radio button states directly from DOM
- Reads textarea values directly from DOM
- Cannot be easily mocked in Jest/jsdom

### 4. **Dual Form Rendering**
- Legacy form (PrimeFeedbackForm components)
- V2 form (FormRenderer component)
- Conditional rendering based on account settings

### 5. **Async Operations**
- `submitL1Feedback` - API call
- `updateNotificationAPI` - API call
- `getUserId` - Async utility
- `setTimeout` for delayed UI updates

### 6. **Redux Integration**
- Uses `useDispatch` for state updates
- Commented out dispatch call (line 135)
- Requires Redux store in test environment

### 7. **Event Communication**
- `SendMessageToParent` for widget communication
- `PrimeEvent` enum for event types
- Parent-child communication protocol

## Testing Challenges

### Challenge 1: Hook Mocking Complexity
```typescript
// Component uses hooks from multiple modules
const { updateNotification: updateNotificationAPI } = useNotifications();
const dispatch = useDispatch();
const { locale } = useIntl();
const { account } = useAccount();
const isMobileBreakpoint = useDeviceTypeContext().isMobile;
```

**Issue**: Jest module hoisting makes it difficult to mock hooks that return complex objects.

### Challenge 2: DOM-Based Form Submission
```typescript
const inputElement = document.getElementById(`${questionId}-${i}`) as HTMLInputElement;
if (inputElement && inputElement.checked) {
  answer = inputElement.value;
}
```

**Issue**: Component reads form data directly from DOM instead of using controlled components or refs. This makes testing form submission logic very difficult.

### Challenge 3: Complex Data Initialization
```typescript
const trainingEnrollment = (isParentCourse ? trainingInstance : training).enrollment;
const enrolledInstance = trainingEnrollment.loInstance;
const enrollment = enrolledInstance.enrollment
  ? enrolledInstance.enrollment
  : trainingEnrollment;
```

**Issue**: Deep object nesting and conditional logic require elaborate mock data structures.

### Challenge 4: Timing-Dependent Behavior
```typescript
setTimeout(() => {
  closeFeedbackPopUp(parentLo.id, userNotification.id);
}, feedbackSubmitTimer); // 2000ms
```

**Issue**: Success/failure messages displayed with 2-second delays require async testing with timer mocks.

## Attempted Testing Approach

1. **Mock all external hooks** ✅ Attempted
2. **Mock Redux useDispatch** ✅ Attempted  
3. **Mock child components** ✅ Implemented
4. **Create minimal mock data** ✅ Implemented
5. **Test basic rendering** ❌ Failed - Hook mocking issues

## Why Tests Fail

The primary blocker is the Jest module hoisting and how `jest.mock` handles variable scoping. The pattern:

```typescript
jest.mock('../../../hooks', () => ({
  useNotifications: jest.fn(() => ({
    updateNotification: jest.fn(),
  })),
}));
```

Results in `useNotifications()` returning `undefined` due to hoisting complications.

## Recommendations

### Short Term (Testing)
1. **Skip comprehensive unit testing** - Focus on integration/E2E
2. **Test child components** individually (PrimeFeedbackForm ✅ already tested)
3. **Manual QA** for this dialog
4. **Cypress/Playwright** for full flow testing

### Long Term (Refactoring)
1. **Extract business logic** into testable functions:
   - `getFeedbackSubmissionDetails()` → Pure function
   - `getFeedbackSubmissionPayload()` → Pure function
   - Form validation logic → Separate module

2. **Use controlled components** instead of direct DOM queries:
   ```typescript
   // Instead of: document.getElementById()
   // Use: useState for form values
   ```

3. **Separate concerns**:
   - `FeedbackDialogContainer` (logic, hooks)
   - `FeedbackDialogPresentation` (UI)
   - `FeedbackFormLogic` (form handling)

4. **Dependency injection** for external services:
   ```typescript
   const FeedbackDialog = ({ notificationService, feedbackService }) => {
     // Inject dependencies instead of using hooks
   }
   ```

## Alternative: Integration Testing

Instead of unit tests, this component is better suited for integration testing:

```typescript
// Integration test with real Redux store
describe('FeedbackDialog Integration', () => {
  it('should submit feedback and close dialog', async () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <FeedbackDialog {...props} />
      </Provider>
    );
    
    // Fill form
    // Submit
    // Verify API calls
    // Verify dialog closes
  });
});
```

## Similar Components in Codebase

Other components with similar complexity that may face same challenges:
- `PrimeTrainingCardV2` (1,184 LOC) - Already documented as needing refactoring
- `ALMSkillComponent` (904 LOC) - Already tested with 52% coverage
- `ExternalSkillGraphComponent` (1,355 LOC) - Deferred (WebGL)

## Key Takeaway

**This component demonstrates why "testability" should be a first-class concern during development.**

Components that:
- Use 10+ hooks
- Have deep prop drilling
- Directly manipulate DOM
- Mix business logic with UI
- Have complex conditional rendering

Are exponentially harder to test after the fact.

## Estimated Refactoring Effort

To make this component properly testable:
- **Pure function extraction**: 4-6 hours
- **Controlled component refactoring**: 6-8 hours
- **Hook dependency injection**: 4-6 hours
- **Writing comprehensive tests**: 6-8 hours
- **Total**: **20-28 hours** (2.5-3.5 days)

## Current Status

- **Tests Written**: 26 tests (Basic coverage attempted)
- **Tests Passing**: 0/26 (Mock configuration issues)
- **Recommendation**: **DEFER** until refactoring or use E2E testing

## Files
- Test file (incomplete): `src/almLib/tests/components/ALMFeedback/PrimeFeedbackDialog.spec.tsx`
- Component: `src/almLib/components/ALMFeedback/PrimeFeedbackDialog.tsx`
- Analysis: `src/almLib/tests/components/ALMFeedback/PRIMEFEEDBACKDIALOG_ANALYSIS.md`

## Conclusion

This component is a prime example of **technical debt** where complexity has accumulated to the point where testing becomes impractical without significant refactoring. The better path forward is:

1. ✅ Test child components (PrimeFeedbackForm - done)
2. ✅ Document testing challenges (this document)
3. ⏭️ Move to E2E testing for this dialog
4. 📋 Add to refactoring backlog
5. ✅ Continue testing simpler, more testable components

**Priority**: Continue with other components that provide better ROI for testing effort.

