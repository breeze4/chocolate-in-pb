# Implementation Tasks for Chocolate in PB

This document contains the atomic, incremental, and always-functional tasks needed to implement the complete micro-frontend system with shared application core.

## Phase 1: Core Services and Infrastructure

### Task 1: Create StateService with basic RxJS state management ✅ COMPLETED
- Create `src/app/services/state.service.ts`
- Implement `AppState` interface with `currentUser` and `isLoading` properties
- Implement `StateService` with `BehaviorSubject` for state management
- Add `getState()`, `selectIsLoading()`, and `setCurrentUser()` methods
- Provide service at root level

### Task 2: Create RouterBridgeService for cross-framework navigation ✅ COMPLETED
- Create `src/app/services/router-bridge.service.ts`
- Implement `RouteInfo` interface with `url`, `params`, and `queryParams`
- Implement `RouterBridgeService` with observable route stream
- Add `navigate()` method to wrap Angular Router
- Inject Angular Router and create route$ observable from NavigationEnd events

### Task 3: Create UiService for global UI element management ✅ COMPLETED
- Create `src/app/services/ui.service.ts`
- Implement `ToastConfig` interface with `message` and `type` properties
- Implement `UiService` with `toast$` Subject
- Add `showToast()` method to emit toast events
- Provide service at root level

### Task 4: Create ComponentLoaderService with manifest and package.json reading ✅ COMPLETED
- Create `src/app/services/component-loader.service.ts`
- Implement `ComponentConfig` and `ComponentManifest` interfaces
- Add `loadManifest()` method to fetch component-manifest.json
- Add `loadPackageJson()` method to fetch package.json
- Implement `getComponentConfig()` with manifest and package.json fallback logic
- Add `generateConfigFromPackageJson()` for automatic component detection

### Task 5: Update AppComponent to listen to UiService events ✅ COMPLETED
- Update `src/app/app.component.ts` to inject UiService
- Add ngOnInit lifecycle to subscribe to `toast$` observable
- Implement toast display using console.log (temporary implementation)
- Add ngOnDestroy with proper subscription cleanup
- Add takeUntil operator with destroy$ subject

### Task 6: Create shared React library with AppCoreProvider and hooks ✅ COMPLETED
- Create `libs/shared/src/react/app-core-provider.tsx`
- Implement `AppCoreContext` with createContext
- Create `useObservable` custom hook for RxJS integration
- Implement `AppCoreProvider` component to provide services
- Create `useSharedState` hook with state selectors and mutators
- Create `useRouterBridge` hook with route observable and navigate function
- Create `useUi` hook with showToast function

## Phase 2: Component Loading System

### Task 7: Create DynamicWrapperComponent with service injection ✅ COMPLETED
- Create `src/app/components/dynamic-wrapper/dynamic-wrapper.component.ts`
- Implement component with `@ViewChild` for component root element
- Add `@Input` for componentName property
- Inject ComponentLoaderService in constructor
- Add basic template with component container div
- Implement OnDestroy interface for cleanup

### Task 8: Update DynamicWrapperComponent to pass services to React components ✅ COMPLETED
- Update DynamicWrapperComponent constructor to inject StateService, RouterBridgeService, and UiService
- Modify `ngAfterViewInit` to pass services object to mount function
- Update `MountFn` type definition to accept services parameter
- Add error handling with fallback UI for component loading failures
- Store unmount function for proper cleanup

### Task 9: Implement local component loading in ComponentLoaderService ✅ COMPLETED
- Add `loadComponent()` method to ComponentLoaderService
- Implement `loadLocalComponent()` method with dynamic import from libs directory
- Add error handling for missing local components
- Return loaded module with mount function
- Test with console.log to verify loading mechanism

### Task 10: Implement package component loading in ComponentLoaderService ✅ COMPLETED
- Implement `loadPackageComponent()` method with dynamic import from package names
- Add error handling for missing package components
- Return loaded module with mount function
- Test with console.log to verify package loading mechanism

### Task 11: Add fallback logic between local and package loading ✅ COMPLETED
- Update `loadLocalComponent()` to fallback to package loading on failure
- Update `loadPackageComponent()` to fallback to local loading on failure
- Implement `getDefaultMode()` method based on NODE_ENV
- Add logging for fallback attempts
- Ensure both loading strategies are attempted before failing

### Task 12: Create component manifest configuration support ✅ COMPLETED
- Add manifest loading logic to `loadManifest()` method
- Implement manifest-based component configuration override
- Add environment-specific default mode support from manifest
- Create `getAvailableComponents()` method to list all configured components
- Add manifest validation and error handling

## Phase 3: Component Infrastructure

### Task 13: Create libs directory structure for components ✅ COMPLETED
- Create `libs/shared/` directory for shared utilities
- Create `libs/component-c-publishable/` directory with src folder
- Create `libs/component-d-publishable/` directory with src folder
- Add package.json files for each component library
- Create basic directory structure following the specification

### Task 14: Create component-a with mount function and service integration ✅ COMPLETED
- Create `libs/component-c-publishable/src/index.tsx`
- Implement `ComponentA` React functional component
- Create `mount` function that accepts element and services parameters
- Use ReactDOM.createRoot for mounting
- Wrap component with AppCoreProvider and pass services
- Return unmount function from mount
- Add example usage of useSharedState hook

### Task 15: Create component-b with mount function and service integration ✅ COMPLETED
- Create `libs/component-d-publishable/src/index.tsx`
- Implement `ComponentB` React functional component with different styling
- Create `mount` function following same pattern as component-a
- Use ReactDOM.createRoot for mounting
- Wrap component with AppCoreProvider and pass services
- Return unmount function from mount
- Add example usage of useRouterBridge hook

### Task 16: Add routing configuration for dynamic components ✅ COMPLETED
- Update `src/app/app.routes.ts` to import DynamicWrapperComponent
- Create `ComponentARouteComponent` with dynamic wrapper template
- Create `ComponentBRouteComponent` with dynamic wrapper template
- Add routes for `/component-a` and `/component-b`
- Set default redirect to `/component-a`
- Add wildcard route redirect

### Task 17: Update navbar to include all component routes ✅ COMPLETED
- Update navbar template to include Component A and Component B buttons
- Ensure navigation highlighting works for dynamic routes
- Test navigation between components
- Verify active route detection works correctly

## Phase 4: Build System and Configuration

### Task 18: Configure component build system with rsbuild ✅ COMPLETED
- Create `libs/component-c-publishable/rsbuild.config.ts` with library build configuration
- Create `libs/component-d-publishable/rsbuild.config.ts` with library build configuration
- Configure React plugin and library format (ESM, CJS)
- Set up externals for React and ReactDOM
- Configure UMD builds with global names
- Add build scripts to component package.json files

### Task 19: Add package.json configuration for component packages ✅ COMPLETED
- Update `libs/component-c-publishable/package.json` with proper metadata
- Update `libs/component-d-publishable/package.json` with proper metadata
- Set main, module, and types entry points
- Configure peerDependencies for React
- Add build, dev, and publish scripts
- Set package names as `@chocolate-pb/component-c-publishable` and `@chocolate-pb/component-d-publishable`

### Task 20: Create component-manifest.json with example configuration ✅ COMPLETED
- Create `src/component-manifest.json` with sample configuration
- Define components section with component-a and component-b
- Add environments section with development and production defaults
- Include mode, packageName, version, and localPath configurations
- Add version field and component descriptions

### Task 21: Configure webpack externals for shared dependencies ✅ COMPLETED
- Update Angular build configuration to externalize React dependencies
- Configure rsbuild externals in component configurations
- Ensure single instance of RxJS is used across components
- Test that dependencies are properly shared between Angular and React
- Verify no duplicate React instances in bundle

## Testing Instructions

After completing all tasks, test the following functionality:

1. **Basic Navigation**: Navigate between Component A and Component B using navbar
2. **State Sharing**: Trigger state changes from one component and verify they appear in another
3. **Cross-Framework Routing**: Use React components to navigate to different routes
4. **UI Services**: Trigger toast notifications from React components
5. **Component Loading**: Test both local and package loading modes
6. **Configuration**: Test with and without component-manifest.json
7. **Build System**: Test development and production builds
8. **Error Handling**: Test with missing components and verify fallback behavior