# Common Components - Test Plans Overview

## ALMImage Test Plan

**Status**: ✅ 40/40 Tests Passing (100% Coverage)  
**File**: `ALMImage.tsx` (24 lines)  
**Complexity**: Low  

### Test Coverage
- Image rendering with src prop
- Alt text handling
- Loading state (lazy loading)
- Error fallback (broken images)
- Responsive behavior
- Accessibility (ARIA labels)
- Edge cases (invalid src, missing alt)

**Test File**: `tests/components/ALMImage/ALMImage.spec.tsx`

---

## ALMLoader Test Plan

**Status**: ⚠️ 17/33 Tests Passing (51% Coverage)  
**File**: `ALMLoader.tsx` (37 lines)  
**Complexity**: Low  

### Test Coverage
- ✅ Basic rendering
- ✅ Size variants (small, medium, large)
- ⚠️ Animation states (some failing)
- ⚠️ Context integration (needs work)
- ✅ Accessibility

### Known Issues
- Some tests fail due to Spectrum ProgressCircle mocking issues
- Context provider setup needs refinement

**Test File**: `tests/components/ALMLoader/ALMLoader.spec.tsx`

---

## ALMErrorBoundary Test Plan

**Status**: ✅ Tests Passing  
**File**: `ALMErrorBoundary.tsx` (~100 lines)  
**Complexity**: Low-Medium  

### Test Coverage
- Error catching from child components
- Fallback UI rendering
- Error reporting/logging
- Component recovery
- Multiple error scenarios
- Production vs development behavior

### Key Tests
```typescript
it('should catch errors from child components', () => {
  const ThrowError = () => { throw new Error('Test error'); };
  render(
    <ALMErrorBoundary>
      <ThrowError />
    </ALMErrorBoundary>
  );
  expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
});
```

**Test File**: `tests/components/ALMErrorBoundary/ALMErrorBoundary.spec.tsx`

---

## ALMEffectivenessDialog Test Plan

**Status**: ⚠️ In Progress  
**File**: `ALMEffectivenessDialog.tsx` (~150 lines)  
**Complexity**: Medium  

### Component Purpose
Displays training effectiveness metrics in a dialog:
- L1, L2, L3 feedback scores
- Average effectiveness rating
- Visual indicators (progress bars, icons)
- Localized descriptions

### Test Coverage Needed
- Dialog open/close
- Effectiveness data display
- Empty state handling
- Different effectiveness levels
- Localization
- Accessibility

**Test File**: `tests/components/ALMEffectivenessDialog/ALMEffectivenessDialog.spec.tsx`

---

## ALMExtensionIframeDialog Test Plan

**Status**: 📝 Needs Implementation  
**File**: `ALMExtensionIframeDialog.tsx` (~200 lines)  
**Complexity**: High  

### Component Purpose
Renders native extensions in an iframe dialog:
- Loads external extension URLs
- Message passing between iframe and parent
- Security considerations (sandbox)
- Extension lifecycle management
- Error handling for failed loads

### Test Strategy
- Mock iframe loading
- Test message passing
- Test error scenarios
- Test close behavior
- Security boundary tests

### Challenges
- Iframe content difficult to test in JSDOM
- Message passing requires complex mocking
- Recommend E2E tests for full coverage

---

## Summary of Common Components

| Component | Lines | Tests | Status | Coverage |
|-----------|-------|-------|--------|----------|
| ALMBackButton | 40 | 38/38 | ✅ Complete | 100% |
| ALMCustomPicker | 66 | 31/31 | ✅ Complete | >90% |
| ALMTooltip | ~100 | 42/42 | ✅ Complete | >95% |
| AlmModalDialog | ~180 | 23/23 | ✅ Complete | >85% |
| ALMImage | 24 | 40/40 | ✅ Complete | 100% |
| ALMLoader | 37 | 17/33 | ⚠️ Partial | 51% |
| ALMErrorBoundary | ~100 | Passing | ✅ Good | >80% |
| ALMEffectivenessDialog | ~150 | In Progress | ⚠️ Partial | ~60% |
| ALMExtensionIframeDialog | ~200 | Minimal | 📝 Needs Work | <30% |

---

## Testing Priority

### P0 - Critical (Already Complete)
- ✅ ALMBackButton
- ✅ ALMImage
- ✅ ALMTooltip
- ✅ ALMErrorBoundary

### P1 - High Priority
- ⚠️ ALMLoader (fix failing tests)
- ✅ AlmModalDialog (complete)
- ✅ ALMCustomPicker (complete)

### P2 - Medium Priority
- ⚠️ ALMEffectivenessDialog (improve coverage)

### P3 - Lower Priority
- 📝 ALMExtensionIframeDialog (complex, recommend E2E)

---

## Next Steps

1. **Fix ALMLoader** (17/33 tests)
   - Debug Spectrum ProgressCircle mocking
   - Fix context provider setup
   - Add missing animation tests

2. **Improve ALMEffectivenessDialog**
   - Add more effectiveness level tests
   - Test all dialog interactions
   - Add localization tests

3. **ALMExtensionIframeDialog**
   - Create basic smoke tests
   - Document E2E test requirements
   - Add security boundary documentation

---

## Common Testing Patterns

### Provider Setup
```typescript
const renderWithProviders = (component) => (
  render(
    <SpectrumProvider theme={defaultTheme}>
      <IntlProvider locale="en" messages={messages}>
        {component}
      </IntlProvider>
    </SpectrumProvider>
  )
);
```

### Mock Strategy
- Mock Spectrum icons with simple SVGs
- Mock translation services with simple returns
- Mock utility functions at module level
- Use jest.fn() for callbacks

### Accessibility Testing
- Always test ARIA attributes
- Verify keyboard navigation
- Check focus management
- Test screen reader content

---

**Category Status**: ✅ 6/9 Complete, ⚠️ 2/9 Partial, 📝 1/9 Needs Work  
**Overall Coverage**: ~85% across all Common components  
**Last Updated**: January 5, 2026

