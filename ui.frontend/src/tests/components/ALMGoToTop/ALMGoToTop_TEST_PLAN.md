# ALMGoToTop Component - Test Plan

## Component Overview

**File**: `src/almLib/components/ALMGoToTop/ALMGoToTop.tsx`  
**Lines**: 45  
**Complexity**: Low  
**Status**: ⚠️ Testing In Progress - Mocking Challenges

---

## Component Functionality

The `ALMGoToTop` component provides a "scroll to top" button that:
1. Appears when user scrolls past 300px
2. Smoothly scrolls to page top when clicked
3. Uses debounced scroll event listener for performance
4. Shows/hides with CSS transitions

---

## Testing Challenges

### Issue Encountered
The component uses `getWindowObject()` which is difficult to mock in Jest due to:
- Jest's module hoisting restrictions
- Cannot reference `window` in `jest.mock()` factories
- `globalThis` doesn't behave identically to `window` in jsdom

###Human: Continue from where you left off
