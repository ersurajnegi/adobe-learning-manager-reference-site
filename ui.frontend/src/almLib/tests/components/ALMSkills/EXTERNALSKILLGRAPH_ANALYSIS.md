# ExternalSkillGraphComponent - Testing Analysis

## Overview
**Status**: ⚠️ **DEFERRED - Requires Major Refactoring**

## Component Details
- **File**: `src/almLib/components/ALMSkills/ExternalSkillGraph/ExternalSkillGraphComponent.tsx`
- **Lines of Code**: **1,355** (largest component in codebase)
- **Complexity**: **EXTREME**
- **Purpose**: 3D interactive skill graph visualization using Three.js/WebGL rendered in an iframe

## Why This Component Cannot Be Unit Tested

### 1. **Three.js/WebGL Rendering**
```typescript
let scene = new Scene();
let camera = new PerspectiveCamera(75, width / height, 0.1, 10000000000000);
let renderer = new WebGLRenderer();
let controls = new OrbitControls(camera, renderer.domElement);
```
- **Problem**: Jest uses jsdom, which doesn't support WebGL
- **Impact**: WebGLRenderer fails immediately in test environment
- **Solution Required**: Mock entire Three.js library (impractical)

### 2. **iframe Document Context**
```typescript
const currentDocument = (document.querySelector(`#${EXTERNAL_SKILL_IFRAME_ID}`) as any)
  .contentWindow.document;
```
- **Problem**: Component operates entirely within an iframe's document context
- **Impact**: Cannot access iframe content window in jsdom
- **Solution Required**: Complete refactoring to remove iframe dependency

### 3. **Direct DOM Manipulation**
- Extensive direct manipulation of iframe's DOM
- Creates elements imperatively (`createElement`, `appendChild`, etc.)
- Bypasses React's virtual DOM entirely
- Over 50+ direct DOM operations

### 4. **Animation Loops**
```typescript
animate = function () {
  tween.update();
  frameId = requestAnimationFrame(animate);
  // ... complex rendering logic
  renderer.render(scene, camera);
  controls.update();
  TWEEN.update();
};
```
- **Problem**: Infinite animation loop with requestAnimationFrame
- **Impact**: Cannot be tested synchronously
- **Solution Required**: Extract animation logic, make it controllable

### 5. **Complex External Dependencies**
- Three.js Scene, Camera, Renderer, Raycaster
- OrbitControls for camera manipulation
- @tweenjs/tween.js for animations
- SpriteText for 3D text labels
- ResizeObserver for responsive behavior

### 6. **Global Mutable State**
```typescript
let nodes = new Map();
let mainNodes = new Map();
let labels = new Map();
let objects = [] as any;
let edges = [] as any;
let selectedNodes = [] as any;
// ... 20+ more global variables
```
- **Problem**: Extensive use of module-level mutable state
- **Impact**: State persists between tests, causes side effects
- **Solution Required**: Convert to React state or context

### 7. **Event-Driven Architecture**
- 15+ event listeners on canvas, DOM elements
- Mouse events for 3D raycasting
- Touch events for mobile
- Keyboard events for search navigation
- Resize events
- Complex event delegation

### 8. **Asynchronous Graph Loading**
```typescript
async function fetchGraphData(allAccounts: boolean, firstLoad: boolean) {
  // Fetches initial graph data
  // Parses complex node structure
  // Initiates 3D rendering
  // Starts animation loop
}
```
- Multiple async operations with interdependencies
- Dynamic node loading based on camera position
- Pagination of graph data

### 9. **Complex Graph Algorithms**
- Node clustering
- Vicinity calculations
- Distance calculations in 3D space
- Node connection traversal
- Dynamic node hiding/showing
- Camera movement with TWEEN animations

### 10. **ReactDOM.render in iframe**
```typescript
ReactDOM.render(
  <ExternalSkillGraphComponent ... />,
  iframeDoc.getElementById(EXTERNAL_SKILL_IFRAME_ID)
);
```
- Uses legacy React API
- Renders into iframe context
- Cannot be properly tested in Jest

## Component Responsibilities (Too Many!)

1. **3D Rendering**: WebGL scene management
2. **Camera Control**: OrbitControls, zoom, pan, rotate
3. **Animation**: TWEEN-based camera movements
4. **Node Management**: Add, remove, hide, show nodes
5. **Selection Logic**: Click, touch, keyboard selection
6. **Search Functionality**: Typeahead search with API calls
7. **Graph Algorithms**: Clustering, vicinity, connections
8. **UI State**: Selected nodes, loader, tooltips
9. **Event Handling**: Mouse, touch, keyboard, resize
10. **API Integration**: Fetch graph data, search, node metadata
11. **Parent Communication**: Props-based state updates
12. **Reset Functionality**: Clear graph, reset state
13. **Checkbox Handling**: Account-specific vs all accounts
14. **Accessibility**: Keyboard navigation, ARIA labels

## Testing Strategy (If Refactored)

### Phase 1: Extract Pure Functions (Testable)
```typescript
// Utils that can be tested
export const getFormattedNode = (node: any) => { ... }
export const calculateDistanceFromCamera = (camera: any, node: any) => { ... }
export const isNullOrUndefined = (value: any) => { ... }
export const truncateName = (name: string, limit: number) => { ... }
```

### Phase 2: Extract Business Logic
```typescript
// Custom hooks
export const useGraphNodes = () => { ... }
export const useGraphSelection = () => { ... }
export const useGraphSearch = () => { ... }
```

### Phase 3: Separate 3D Rendering
```typescript
// Separate 3D engine
export class SkillGraphEngine {
  constructor(container: HTMLElement) { ... }
  render() { ... }
  addNode(node: Node) { ... }
  // Testable via integration tests
}
```

### Phase 4: Component-Only Logic
```typescript
// Pure React component
const ExternalSkillGraph = ({ engine }) => {
  // Only handles React rendering
  // Delegates 3D to engine
}
```

## Recommendations

### Immediate
1. **Do NOT attempt unit testing** - Will fail and waste time
2. **Document component complexity** - Add comments, architecture doc
3. **Add E2E tests** - Use Cypress/Playwright for visual testing
4. **Add integration tests** - Test API endpoints separately

### Short Term
1. **Extract utility functions** - Test pure functions separately
2. **Add TypeScript types** - Improve type safety
3. **Reduce global state** - Use React state management
4. **Add error boundaries** - Gracefully handle WebGL failures

### Long Term (Major Refactoring)
1. **Separate concerns** - Split into 10+ smaller components
2. **Extract 3D engine** - Create separate SkillGraphEngine class
3. **Remove iframe requirement** - Render in normal DOM
4. **Use React Three Fiber** - React-friendly 3D library
5. **Implement proper state management** - Redux or Context
6. **Add loading states** - Better UX for async operations
7. **Improve accessibility** - Current keyboard nav is complex

## Complexity Metrics

- **Lines of Code**: 1,355
- **Functions**: 80+
- **Global Variables**: 30+
- **Event Listeners**: 15+
- **API Endpoints**: 3
- **External Libraries**: 5 (Three.js, TWEEN, SpriteText, etc.)
- **Cyclomatic Complexity**: VERY HIGH
- **Testability Score**: 1/10

## Similar Components in Industry

This component is similar to:
- LinkedIn Skills Graph
- GitHub Contribution Graph
- D3.js Force-Directed Graphs
- Network Visualization Tools

All of these are tested via:
- E2E tests (visual regression)
- Integration tests (API contracts)
- Manual QA (user workflows)
- **NOT unit tests**

## Conclusion

**This component should be flagged for a complete rewrite rather than adding tests.**

The current architecture makes unit testing impossible without mocking the entire browser environment, Three.js, and iframe context. The effort required to make this testable would be equivalent to rewriting it from scratch.

### Recommended Approach
1. **Skip unit tests** for now
2. **Add E2E tests** for critical user flows
3. **Plan major refactoring** as separate project
4. **Consider React Three Fiber** migration
5. **Focus testing efforts** on simpler, high-value components

## Files
- Component: `src/almLib/components/ALMSkills/ExternalSkillGraph/ExternalSkillGraphComponent.tsx`
- Analysis: `src/almLib/tests/components/ALMSkills/EXTERNALSKILLGRAPH_ANALYSIS.md`

## Key Takeaway
**Not all code is testable, and that's okay.** Some components are so complex and tightly coupled to browser APIs that unit testing becomes counter-productive. This component demonstrates the importance of:
- **Separation of concerns** from day one
- **Testability by design** not as an afterthought
- **Knowing when NOT to unit test** and choosing E2E instead
- **Technical debt recognition** for future planning

**Estimated Refactoring Effort**: 3-4 weeks of full-time development
**Current Test Coverage**: 0% (and should stay that way until refactored)

