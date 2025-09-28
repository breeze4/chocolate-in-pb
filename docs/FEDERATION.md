# Component Federation System

This micro-frontend system dynamically loads React components within an Angular shell using multiple loading strategies.

## Architecture Overview

### Component Types
- **A & B**: Native Angular components (`component-a-angular`, `component-b-angular`)
- **C & D**: Publishable React libraries (`component-c-publishable`, `component-d-publishable`)
- **E & F**: Local React components (`component-e-local`, `component-f-local`)

### Loading Sources
1. **Local**: Development from workspace (`src/libs/`)
2. **Package**: NPM packages (`@chocolate-pb/component-*`)
3. **Git**: External repositories (`git+https://...`)

### Key Services
- **ComponentLoaderService**: Dynamic module loading with fallback strategies
- **DynamicWrapperComponent**: React component mounting bridge
- **StateService**, **RouterBridgeService**, **UiService**: Cross-framework communication

## Configuration

### Component Manifest (`component-manifest.json`)
Required configuration defining component sources and loading modes:
- Component definitions with `mode`, `localPath`, `packageName`
- Environment-specific defaults (`development`/`production`)
- Fallback strategies between local and package modes

### Loading Strategies
1. **Development**: Local-first with package fallback
2. **Production**: Package-first with local fallback
3. **Mixed**: Per-component configuration override

## Component Interface

All React components must export:
- **`mount(element, services)`**: Mount function returning unmount callback
- **`ComponentX`**: Named component export
- **`default`**: Default component export

## Cross-Framework Communication

Components access Angular services through the **AppCoreProvider**:
- **`useSharedState`**: Global state management
- **`useRouterBridge`**: Navigation and routing
- **`useUi`**: Global UI elements (toasts, modals)

## Development Workflow

### Local Development
```bash
ng serve  # Loads E&F locally, C&D as packages if available
```

### Package Development
```bash
cd libs/component-c-publishable
npm run build && npm publish
```

### Mixed Mode
Configure manifest for component-specific loading strategies.

## Deployment

- **Development**: Local components with git dependencies
- **Staging**: Mixed local/package for testing
- **Production**: Published packages with version locking