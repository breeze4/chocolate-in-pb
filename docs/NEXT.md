## Next Features
Includes: routing, views, rendering root, isolated DOM elements like modals/drawers/toasts

App should use provider patterns, non-framework components that manage routes/UI interactions so that both React and Angular components can access and change the routes, etc and the data loading stays in sync

These are important because it is about using a consistent state and app framework to display the multiple sub-app/components.

There should be a communication path between the apps and it probably needs to be based on RXJS. RXJS/observables are a nice primitive for this and is what the existing angular app heavily uses.

Based on the provided architecture for dynamically loading components, the next set of features addresses the creation of a cohesive application framework. The goal is to move beyond simply rendering isolated components and enable them to interact with a shared application context for state, routing, and global UI elements.

This analysis outlines the technical implementation for these features, focusing on cross-framework communication arbitrated by the Angular shell.

-----

## Next Features: The Shared Application Core

The fundamental challenge is bridging the gap between the Angular shell and the dynamically loaded React components. To solve this, we will introduce a **Shared Application Core**. This is not a single component but a collection of injectable Angular services that are explicitly passed down to each React component upon mounting.

This approach centralizes application logic within the Angular shell, treating React components as presentation layers that consume and interact with this core. The primary communication primitive will be RxJS, leveraging its use in Angular and providing a powerful streaming mechanism for React.

### Architectural Diagram

```
+-------------------------------------------------+
|               Angular Shell App                 |
|                                                 |
| +---------------------------------------------+ |
| |        Shared Application Core (Services)   | |
| |                                             | |
| | +----------------+   +-------------------+  | |
| | |  StateService  |   | RouterBridgeService | |
| | | (RxJS State)   |   | (Angular Router)  | |
| | +----------------+   +-------------------+  | |
| |                                             | |
| | +----------------+   +-------------------+  | |
| | |   UiService    |   |  EventBusService  | |
| | | (Modals/Toasts)|   |  (Generic Events) | |
| | +----------------+   +-------------------+  | |
| +---------------------------------------------+ |
|        ^       ^       ^       ^                |
|        |       |       |       |                |
|    (Inject Services into DynamicWrapper)        |
|                                                 |
| +---------------------------------------------+ |
| |        DynamicWrapperComponent              | |
| |                                             | |
| | module.mount(element, { coreServices }) ---+ |
| |                                             | |
| +---------------------------------------------+ |
+-------------------------------------------------+
             |
             | (Services passed as props)
             |
+-------------------------------------------------+
|                  React Component                |
|                                                 |
|  +-------------------------------------------+  |
|  |           React Context Provider          |  |
|  |        (Receives coreServices)            |  |
|  +-------------------------------------------+  |
|  |      ^                    ^                |  |
|  | (useSharedState)   (useRouterBridge)      |  |
|  |      |                    |                |  |
|  | +----------+         +----------+         |  |
|  | | Feature A|         | Feature B|         |  |
|  | +----------+         +----------+         |  |
|  +-------------------------------------------+  |
+-------------------------------------------------+

```

-----

## 1\. Shared State Management

**Problem:** React components are isolated and cannot share data. A global state management solution is required.

**Solution:** An RxJS-based `StateService` in Angular will act as the single source of truth.

### Nuts and Bolts

**a. `StateService` (Angular)**
This service will hold the application state in an RxJS `BehaviorSubject`.

`src/app/services/state.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

export interface AppState {
  currentUser: { id: string; name: string } | null;
  isLoading: boolean;
  // ... other shared state properties
}

const initialState: AppState = {
  currentUser: null,
  isLoading: false,
};

@Injectable({ providedIn: 'root' })
export class StateService {
  private readonly state$ = new BehaviorSubject<AppState>(initialState);

  // Selector for the entire state
  public getState(): Observable<AppState> {
    return this.state$.asObservable();
  }

  // Example selector for a slice of state
  public selectIsLoading(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.isLoading),
      distinctUntilChanged()
    );
  }

  // Example mutator
  public setCurrentUser(user: { id: string; name: string } | null): void {
    this.state$.next({ ...this.state$.value, currentUser: user });
  }
}
```

**b. Passing the Service to React**
The `DynamicWrapperComponent` will inject the `StateService` and pass its public interface to the React component's `mount` function.

`src/app/components/dynamic-wrapper/dynamic-wrapper.component.ts`:

```typescript
// ... imports
import { StateService } from '../../services/state.service';
// ...
type MountFn = (el: HTMLElement, props: { stateService: StateService }) => () => void;

export class DynamicWrapperComponent implements AfterViewInit, OnDestroy {
  // ...
  constructor(
    private componentLoader: ComponentLoaderService,
    private stateService: StateService // Inject the service
  ) {}

  async ngAfterViewInit() {
    // ...
    const module = await this.componentLoader.loadComponent(this.componentName);
    const mount: MountFn = module.mount;
    
    // Pass the service instance to the mount function
    this.unmount = mount(this.componentRoot.nativeElement, {
      stateService: this.stateService
    });
    // ...
  }
  // ...
}
```

**c. Consuming State in React**
React components will use a Context and custom hooks to interact with the service, converting RxJS Observables into React state.

`libs/shared/src/react/app-core-provider.tsx`:

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Observable } from 'rxjs';

// This context will hold the Angular services
const AppCoreContext = createContext<any>(null);

// Custom hook to consume an observable
function useObservable<T>(observable: Observable<T>, initialValue: T): T {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    const subscription = observable.subscribe(setValue);
    return () => subscription.unsubscribe();
  }, [observable]);

  return value;
}

// Provider component
export const AppCoreProvider = ({ children, services }) => {
  return (
    <AppCoreContext.Provider value={services}>
      {children}
    </AppCoreContext.Provider>
  );
};

// Custom hook for React components to access the state service
export const useSharedState = () => {
  const { stateService } = useContext(AppCoreContext);
  
  return {
    // Expose selectors as hooks
    useIsLoading: () => useObservable(stateService.selectIsLoading(), false),
    // Expose mutators directly
    setCurrentUser: stateService.setCurrentUser.bind(stateService)
  };
};
```

`libs/component-a/src/index.tsx`:

```typescript
// ... imports from React and shared provider
import { AppCoreProvider, useSharedState } from '@chocolate-pb/shared/react';

// Updated mount function
export const mount = (element: HTMLElement, { stateService }) => {
  const root = ReactDOM.createRoot(element);
  root.render(
    <React.StrictMode>
      <AppCoreProvider services={{ stateService }}>
        <ComponentA />
      </AppCoreProvider>
    </React.StrictMode>
  );
  return () => root.unmount();
};

const ComponentA: React.FC = () => {
  const { useIsLoading, setCurrentUser } = useSharedState();
  const isLoading = useIsLoading();

  return (
    <div>
      <h1>Component A</h1>
      <p>Loading status from shared state: {isLoading ? 'Loading...' : 'Idle'}</p>
      <button onClick={() => setCurrentUser({ id: '1', name: 'React User' })}>
        Set User from React
      </button>
    </div>
  );
};
```

## 2\. Cross-Framework Routing

**Problem:** Angular controls the browser's URL. React components need a way to navigate and be aware of route changes.

**Solution:** A `RouterBridgeService` in Angular will expose navigation methods and an Observable of route events.

### Nuts and Bolts

**a. `RouterBridgeService` (Angular)**

`src/app/services/router-bridge.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

export interface RouteInfo {
  url: string;
  params: Record<string, any>;
  queryParams: Record<string, any>;
}

@Injectable({ providedIn: 'root' })
export class RouterBridgeService {
  public readonly route$: Observable<RouteInfo>;

  constructor(private router: Router) {
    this.route$ = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => ({
        url: event.urlAfterRedirects,
        // In a real app, you would traverse the activated route tree for params
        params: {}, 
        queryParams: {}
      }))
    );
  }

  // Method for React to call
  public navigate(commands: any[]): void {
    this.router.navigate(commands);
  }
}
```

**b. Integration with React**
This follows the same pattern: inject the `RouterBridgeService` into `DynamicWrapperComponent`, pass it to `mount`, provide it via the `AppCoreProvider`, and create a custom hook.

`libs/shared/src/react/app-core-provider.tsx`:

```typescript
// ... (inside useSharedState or a new useRouterBridge hook)
export const useRouterBridge = () => {
  const { routerBridgeService } = useContext(AppCoreContext);
  
  return {
    useRoute: () => useObservable(routerBridgeService.route$, { url: '' }),
    navigate: routerBridgeService.navigate.bind(routerBridgeService)
  };
};
```

`libs/component-a/src/index.tsx`:

```typescript
const ComponentA: React.FC = () => {
  const { navigate } = useRouterBridge();

  return (
    <button onClick={() => navigate(['/component-b'])}>
      Go to Component B from React
    </button>
  );
};
```

## 3\. UI Services for Isolated Elements (Modals, Toasts)

**Problem:** A React component needs to trigger a global UI element like a modal or toast, which should be managed by the shell for consistency.

**Solution:** A `UiService` in Angular that manages a "rendering root" for these elements. React components call methods on this service to trigger UI events.

### Nuts and Bolts

**a. `UiService` (Angular)**
This service uses RxJS `Subjects` as command channels. The root Angular component listens to these channels.

`src/app/services/ui.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ToastConfig {
  message: string;
  type: 'success' | 'error';
}

@Injectable({ providedIn: 'root' })
export class UiService {
  public readonly toast$ = new Subject<ToastConfig>();

  public showToast(config: ToastConfig): void {
    this.toast$.next(config);
  }
}
```

**b. Root Component Listener (Angular)**
The main `AppComponent` subscribes to the service and uses an Angular UI library (e.g., Angular Material) to display the element.

`src/app/app.component.ts`:

```typescript
// ...
import { UiService } from './services/ui.service';
// Assuming Angular Material MatSnackBar
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({ /* ... */ })
export class AppComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  constructor(private uiService: UiService, private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.uiService.toast$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(config => {
      this.snackBar.open(config.message, 'Close', { duration: 3000 });
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

**c. Triggering from React**
The pattern repeats: inject `UiService`, pass it via `mount`, create a `useUi` hook, and call it.

`libs/component-a/src/index.tsx`:

```typescript
const { showToast } = useUi(); // Assuming a useUi hook is created

return (
  <button onClick={() => showToast({ message: 'Hello from React!', type: 'success' })}>
    Show Toast
  </button>
);
```

-----

## Red Teaming & Critical Analysis

### Potential Risks and Mitigations

1.  **Tight Coupling:** Passing entire Angular service instances to React creates a tight coupling.

      * **Critique:** While true, this is a pragmatic choice for a hybrid system. The coupling is explicit and contained within the `mount` function. The React component itself only interacts with a well-defined interface (`StateService`, etc.), not the entire Angular framework.
      * **Mitigation:** Define clear, minimal interfaces for the services in a shared library (`libs/shared/types`) that both Angular and React can reference. Avoid passing complex, Angular-specific objects.

2.  **RxJS Version Mismatch:** The Angular shell and the React components might depend on different versions of RxJS, leading to runtime errors.

      * **Critique:** This is a significant dependency management risk, especially if React components are built and versioned independently.
      * **Mitigation:** Use webpack `externals` or a similar mechanism in the React component's build configuration to ensure it uses the *single instance* of RxJS provided by the Angular shell, rather than bundling its own.

3.  **Performance:** `useObservable` hook creates a new subscription for every component instance. Frequent, large state updates could cause performance issues.

      * **Critique:** The naive implementation can be inefficient. Re-renders in React can be costly.
      * **Mitigation:** The `StateService` must provide fine-grained selectors (`selectIsLoading`) that use operators like `map` and `distinctUntilChanged` to prevent unnecessary emissions. React components should subscribe to the smallest slice of state they need.

4.  **Complexity:** This architecture adds a non-trivial "bridge" layer that requires careful maintenance and documentation.

      * **Critique:** The learning curve for new developers increases. Debugging issues that cross the framework boundary can be difficult.
      * **Mitigation:** Create a shared library (`@chocolate-pb/shared-react`) containing the `AppCoreProvider` and all custom hooks (`useSharedState`, `useRouterBridge`, etc.). This abstracts away the bridging logic, so React developers only need to import and use these hooks, following familiar React patterns.

### Alternative Approaches Considered

  * **Web Components & Custom Events:** Using standard browser Custom Events for communication. This is more decoupled but is less type-safe, loses the power of RxJS streams, and requires more boilerplate for state management.
  * **Micro-frontend Frameworks (e.g., single-spa):** These provide robust, out-of-the-box solutions for this exact problem. This would be a better choice for a greenfield project but might be too heavy or invasive to integrate into an existing, large Angular application. The proposed "Shared Application Core" is a more bespoke, lightweight solution tailored to the existing architecture.