# useTrainingListLogic Hook - Test Plan

## Overview
Comprehensive test plan for the `useTrainingListLogic` custom hook used in `PrimeTrainingList` component.

**Hook Location**: `components/Catalog/PrimeTrainingList/hooks/useTrainingListLogic.ts`  
**Lines of Code**: 220  
**Complexity**: High (multiple dependencies, state management, async operations)

---

## Hook Signature

```typescript
export const useTrainingListLogic = (
  training: PrimeLearningObject,
  account: PrimeAccount,
  guest: boolean | undefined,
  signUpURL: string | undefined,
  almDomain: string | undefined,
  handleLoEnrollment: Function | undefined,
  updateLearningObject: Function | undefined,
  removeTrainingFromListById: Function | undefined
)
```

---

## Dependencies

### External Hooks
- `useTrainingCard` - Training card logic and state
- `useJobAids` - Job aid enrollment and actions
- `useIntl` - Internationalization
- `useAlert` - Alert/notification system

### Utilities
- `modifyTimeDDMMYY` - Date formatting
- `getFormattedPrice` - Price formatting
- `GetTranslation` - Translation service
- `splitStringIntoArray` - String utility
- `canShowPrice` - Price visibility logic
- `downloadFile` - File download
- `getALMObject` - Global ALM object
- `navigateToLogin` - Guest navigation

---

## Test Coverage Plan

### 1. Hook Initialization (5 tests)
- ✅ Should initialize successfully with valid props
- ✅ Should call useTrainingCard with training object
- ✅ Should call useJobAids with correct parameters
- ✅ Should initialize state variables correctly
- ✅ Should handle missing optional parameters

### 2. Computed Values - Format & Type (6 tests)
- ✅ Should compute formatLabel from training format
- ✅ Should return empty string when format is undefined
- ✅ Should compute trainingTypeLabel from training type
- ✅ Should return empty string when type is undefined
- ✅ Should format skill values correctly
- ✅ Should return "N/A" translation when no skills

### 3. Computed Values - Price (5 tests)
- ✅ Should compute priceHtml when price is showable
- ✅ Should return null when canShowPrice returns false
- ✅ Should format price using getFormattedPrice
- ✅ Should handle free training (price = 0)
- ✅ Should handle undefined price

### 4. Computed Values - Dates (8 tests)
- ✅ Should compute publishedDate for regular training
- ✅ Should use dateUpdated for Learning Program
- ✅ Should use datePublished for other types
- ✅ Should return empty object when no date
- ✅ Should format date using modifyTimeDDMMYY
- ✅ Should compute dueDate from enrollment
- ✅ Should use completionDeadline from enrollment
- ✅ Should return empty object when no enrollment

### 5. Computed Values - Description & Skills (4 tests)
- ✅ Should use description when available
- ✅ Should fallback to overview when no description
- ✅ Should extract first skill from skillNames
- ✅ Should show N/A when no skills

### 6. Job Aid Download Logic (7 tests)
- ✅ Should detect downloadable job aid
- ✅ Should set jobAidDownloadUrl for downloadable job aids
- ✅ Should return false for non-job-aid training
- ✅ Should return false when no resources
- ✅ Should return false for OTHER content type
- ✅ Should return false when no download URL
- ✅ Should handle multiple instances correctly

### 7. State Management (3 tests)
- ✅ Should initialize showEffectivenessDialog as false
- ✅ Should toggle showEffectivenessDialog
- ✅ Should maintain jobAidDownloadUrl state

### 8. Event Handler - toggleEffectivenessDialog (2 tests)
- ✅ Should toggle from false to true
- ✅ Should toggle from true to false

### 9. Event Handler - handleNavigation (4 tests)
- ✅ Should call navigateToLogin for guest users
- ✅ Should call cardClickHandler for logged-in users
- ✅ Should pass correct parameters to navigateToLogin
- ✅ Should not crash when cardClickHandler is undefined

### 10. Event Handler - addToMyListClickHandler (6 tests)
- ✅ Should call enroll function
- ✅ Should show success alert on successful enrollment
- ✅ Should show correct success message
- ✅ Should catch enrollment errors
- ✅ Should show error alert on failure
- ✅ Should use AlertType.success and AlertType.error correctly

### 11. Event Handler - exploreClickHandler (6 tests)
- ✅ Should call enroll function
- ✅ Should call handleJobAidClick with training
- ✅ Should not show alert on success
- ✅ Should catch errors
- ✅ Should show error alert on failure
- ✅ Should be memoized with useCallback

### 12. Event Handler - downloadClickHandler (10 tests)
- ✅ Should enroll if not already enrolled
- ✅ Should show success alert after enrollment
- ✅ Should call downloadFile with jobAidDownloadUrl
- ✅ Should not enroll if already enrolled
- ✅ Should still download when already enrolled
- ✅ Should handle enrollment errors
- ✅ Should show error alert on failure
- ✅ Should be memoized with useCallback
- ✅ Should handle empty jobAidDownloadUrl
- ✅ Should handle async enroll completion before download

### 13. Event Handler - redirectActionHandler (8 tests)
- ✅ Should prevent default for regular clicks
- ✅ Should call exploreClickHandler for job aids
- ✅ Should call handleNavigation for non-job-aids
- ✅ Should allow default behavior for Ctrl+Click
- ✅ Should allow default behavior for Meta+Click (Mac)
- ✅ Should check getALMObject().getTrainingUrl exists
- ✅ Should not prevent default when getTrainingUrl is defined with Ctrl
- ✅ Should not prevent default when getTrainingUrl is defined with Meta

### 14. Return Values (3 tests)
- ✅ Should return all computed values
- ✅ Should return all event handlers
- ✅ Should return unenroll function from useJobAids

### 15. Integration Tests (5 tests)
- ✅ Should work with complete training object
- ✅ Should work with minimal training object
- ✅ Should handle undefined callbacks gracefully
- ✅ Should work for guest and logged-in users
- ✅ Should work for different training types (course, program, job aid)

### 16. Edge Cases & Error Handling (8 tests)
- ✅ Should handle null/undefined training gracefully
- ✅ Should handle missing instances array
- ✅ Should handle malformed date strings
- ✅ Should handle missing locale
- ✅ Should handle enrollment without loInstance
- ✅ Should handle missing skillNames
- ✅ Should handle very long skill strings
- ✅ Should handle concurrent async operations

---

## Total Test Count: **90 tests**

---

## Test Organization

```
describe('useTrainingListLogic')
├── describe('Hook Initialization')
├── describe('Computed Values - Format & Type')
├── describe('Computed Values - Price')
├── describe('Computed Values - Dates')
├── describe('Computed Values - Description & Skills')
├── describe('Job Aid Download Logic')
├── describe('State Management')
├── describe('Event Handlers')
│   ├── describe('toggleEffectivenessDialog')
│   ├── describe('handleNavigation')
│   ├── describe('addToMyListClickHandler')
│   ├── describe('exploreClickHandler')
│   ├── describe('downloadClickHandler')
│   └── describe('redirectActionHandler')
├── describe('Return Values')
├── describe('Integration Tests')
└── describe('Edge Cases & Error Handling')
```

---

## Mock Strategy

### Hooks to Mock
- `useTrainingCard` - Return controlled training data
- `useJobAids` - Return mock enrollment functions
- `useIntl` - Return mock locale
- `useAlert` - Return mock alert function

### Utilities to Mock
- `modifyTimeDDMMYY` - Return formatted date string
- `getFormattedPrice` - Return formatted price
- `GetTranslation` - Return translation key or value
- `splitStringIntoArray` - Return split array
- `canShowPrice` - Return boolean
- `downloadFile` - Mock file download
- `getALMObject` - Return mock ALM object
- `navigateToLogin` - Mock navigation
- `formatMap` - Mock format mapping

---

## Coverage Goals

- **Statement Coverage**: ≥ 95%
- **Branch Coverage**: ≥ 90%
- **Function Coverage**: 100%
- **Line Coverage**: ≥ 95%

---

## Testing Tools

- **Framework**: Jest
- **Render Hook**: Custom renderHook implementation (React Testing Library v9 compatible)
- **Mocking**: jest.mock, jest.fn()
- **Async Testing**: Promises, async/await, waitFor
- **Assertions**: expect, toBe, toHaveBeenCalled, etc.

---

## Success Criteria

✅ All 90 tests passing  
✅ ≥ 95% coverage across all metrics  
✅ All edge cases handled  
✅ All async operations tested  
✅ All memoization (useCallback, useMemo) verified  
✅ Zero console errors or warnings

---

**Created**: January 8, 2026  
**Status**: Ready for Implementation

