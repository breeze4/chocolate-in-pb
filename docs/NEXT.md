# Next Features

Building on the component federation system, these features create a cohesive application framework enabling cross-framework communication and shared state.

## Shared Application Core

The Angular shell provides services that React components can access through the **AppCoreProvider**:

### Core Services
- **StateService**: RxJS-based global state management
- **RouterBridgeService**: Cross-framework navigation
- **UiService**: Global UI elements (modals, toasts, drawers)
- **EventBusService**: Generic event communication

### React Integration Hooks
- **`useSharedState`**: Access and mutate global state
- **`useRouterBridge`**: Navigate and subscribe to route changes
- **`useUi`**: Trigger global UI elements
- **`useObservable`**: RxJS stream integration utility

## Architecture Pattern

```
Angular Shell (State Owner)
    ↓ (services injected via mount)
React Components (State Consumers)
    ↓ (hooks access services)
UI Features (Modals, Navigation, etc.)
```

## Implementation Status

### ✅ Completed
- Basic StateService with user state and loading indicators
- RouterBridgeService with Angular Router integration
- UiService with toast notifications
- AppCoreProvider with React Context
- Custom hooks for service access

### 🚧 Next Phase
- **Modal Management**: Portal-based modals managed by UiService
- **Drawer/Sidebar**: Global drawer state and positioning
- **Advanced Routing**: Deep linking and route parameters
- **Data Loading**: Centralized data fetching patterns
- **Error Boundaries**: Global error handling

### 🔮 Future Enhancements
- **Persistence**: State hydration/dehydration
- **Theming**: Cross-framework theme provider
- **Analytics**: Event tracking integration
- **Performance**: Component lazy loading optimization

## Key Benefits

1. **Consistent State**: Single source of truth across frameworks
2. **Coordinated UI**: Global elements work seamlessly with components
3. **Simplified Development**: Components focus on presentation, not state management
4. **Framework Agnostic**: Services can support future Vue/Svelte components