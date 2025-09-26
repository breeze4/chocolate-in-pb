# Chocolate in PB - Component Loading System

The chocolate-in-pb application loads React components dynamically based on configuration. Components can be loaded from:

1. Local workspace files (development)
2. NPM packages (production)
3. Git repositories (external teams)

Configuration is determined by:
1. `component-manifest.json` (explicit configuration)
2. `package.json` dependencies (automatic fallback)
3. Environment variables (`NODE_ENV`)

## System Components

### Angular Shell
- Angular 17 application with standalone components
- Routes: `/component-a`, `/component-b`, `/component-c`
- NavbarComponent: navigation between routes
- DynamicWrapperComponent: loads and mounts React components
- ComponentLoaderService: determines component source and loads modules

### Component Sources
1. **Local Workspace**: `libs/component-*/src/index.tsx`
2. **NPM Packages**: `@chocolate-pb/component-*` installed in node_modules
3. **Git Repositories**: `git+https://github.com/org/component-*.git#branch`

### Configuration Priority
1. `component-manifest.json` (if exists)
2. `package.json` dependencies (automatic)
3. Default: local in development, package in production

-----

## Implementation Strategy

### Step 1: Workspace Structure

Create an Nx or Angular workspace with component packages:

```
chocolate-in-pb/
├── apps/
│   └── shell/                 # Angular shell application
├── libs/
│   ├── component-a/           # React Component A package
│   ├── component-b/           # React Component B package
│   └── shared/                # Shared utilities
├── component-manifest.json    # Component loading configuration
├── nx.json                    # Workspace configuration
└── package.json              # Root package.json
```

### Step 2: Component Loading Strategy

The system supports three loading strategies with automatic fallbacks:

#### Strategy 1: Explicit Manifest (Optional)
Create `component-manifest.json` for explicit control:

```json
{
  "version": "1.0.0",
  "components": {
    "component-a": {
      "mode": "local",
      "localPath": "./libs/component-a",
      "packageName": "@chocolate-pb/component-a",
      "version": "^1.2.0"
    },
    "component-b": {
      "mode": "package",
      "packageName": "@chocolate-pb/component-b",
      "version": "^2.1.0"
    }
  },
  "environments": {
    "development": {
      "defaultMode": "local"
    },
    "production": {
      "defaultMode": "package"
    }
  }
}
```

#### Strategy 2: Package.json Fallback (Default)
If no manifest is provided, the system automatically:

1. **Reads package.json** to discover component packages
2. **Generates configuration** based on installed dependencies
3. **Uses smart defaults**:
   - Development: `local` mode (load from workspace)
   - Production: `package` mode (load from npm packages)

**Example package.json:**
```json
{
  "dependencies": {
    "@chocolate-pb/component-a": "^1.2.0",
    "@chocolate-pb/component-b": "^2.1.0"
  }
}
```

This automatically creates the equivalent configuration:
```typescript
// Auto-generated config
{
  "component-a": {
    "mode": "local", // in development
    "packageName": "@chocolate-pb/component-a",
    "version": "^1.2.0",
    "localPath": "./libs/component-a"
  },
  "component-b": {
    "mode": "local", // in development
    "packageName": "@chocolate-pb/component-b",
    "version": "^2.1.0",
    "localPath": "./libs/component-b"
  }
}
```

#### Strategy 3: Pure Local Development
Components not found in package.json default to local-only mode:

```typescript
{
  "mode": "local",
  "localPath": "./libs/component-name",
  "packageName": "@chocolate-pb/component-name",
  "version": "0.0.0"
}
```

### Step 3: Component Package Structure

Each component package follows this structure:

**`libs/component-a/package.json`**
```json
{
  "name": "@chocolate-pb/component-a",
  "version": "1.2.0",
  "main": "dist/index.js",
  "module": "dist/index.esm.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "build": "rsbuild build --lib",
    "dev": "rsbuild dev --lib",
    "publish:npm": "npm publish --access public"
  },
  "peerDependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  }
}
```

**`libs/component-a/src/index.tsx`**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';

// Component definition
export const ComponentA: React.FC = () => {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Component A - React Application</h1>
      <p>This is Component A loaded as a package inside the Angular shell.</p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1rem',
        marginTop: '2rem'
      }}>
        <div style={{
          background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          React Feature 1
        </div>
        <div style={{
          background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          React Feature 2
        </div>
      </div>
    </div>
  );
};

// Mount function for Angular integration
export const mount = (element: HTMLElement): (() => void) => {
  const root = ReactDOM.createRoot(element);
  root.render(
    <React.StrictMode>
      <ComponentA />
    </React.StrictMode>
  );

  return () => root.unmount();
};

export default ComponentA;
```

**`libs/component-a/rsbuild.config.ts`**
```typescript
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  lib: {
    format: ['esm', 'cjs'],
    umd: {
      name: 'ChocolatePbComponentA',
      globals: {
        react: 'React',
        'react-dom': 'ReactDOM'
      }
    }
  },
  output: {
    target: 'web'
  },
  externals: {
    react: 'React',
    'react-dom': 'ReactDOM'
  }
});
```

### Step 4: Angular Shell Component Loader

Create a dynamic component loader service that uses the manifest:

**`src/app/services/component-loader.service.ts`**

```typescript
import { Injectable } from '@angular/core';

interface ComponentConfig {
  mode: 'local' | 'package';
  localPath?: string;
  packageName?: string;
  version?: string;
}

interface ComponentManifest {
  components: Record<string, ComponentConfig>;
  environments: Record<string, { defaultMode: 'local' | 'package' }>;
}

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

@Injectable({
  providedIn: 'root'
})
export class ComponentLoaderService {
  private manifest: ComponentManifest | null = null;
  private packageJson: PackageJson | null = null;
  private manifestLoadAttempted = false;

  async loadManifest(): Promise<void> {
    if (this.manifestLoadAttempted) return;

    this.manifestLoadAttempted = true;
    try {
      const response = await fetch('/component-manifest.json');
      if (response.ok) {
        this.manifest = await response.json();
        console.log('Component manifest loaded successfully');
      } else {
        console.log('No component manifest found, using package.json fallback');
      }
    } catch (error) {
      console.log('No component manifest found, using package.json fallback');
    }
  }

  async loadPackageJson(): Promise<void> {
    if (this.packageJson) return;

    try {
      const response = await fetch('/package.json');
      if (response.ok) {
        this.packageJson = await response.json();
      }
    } catch (error) {
      console.warn('Failed to load package.json:', error);
    }
  }

  async loadComponent(componentName: string): Promise<any> {
    await this.loadManifest();
    await this.loadPackageJson();

    // Get config from manifest or generate default from package.json
    const config = this.getComponentConfig(componentName);

    if (!config) {
      throw new Error(`Component ${componentName} not found in manifest or package.json`);
    }

    const mode = config.mode || this.getDefaultMode();

    if (mode === 'local') {
      return this.loadLocalComponent(componentName, config);
    } else {
      return this.loadPackageComponent(componentName, config);
    }
  }

  private getComponentConfig(componentName: string): ComponentConfig | null {
    // First check if component is defined in manifest
    if (this.manifest?.components[componentName]) {
      return this.manifest.components[componentName];
    }

    // Fallback to package.json-based configuration
    return this.generateConfigFromPackageJson(componentName);
  }

  private generateConfigFromPackageJson(componentName: string): ComponentConfig | null {
    if (!this.packageJson) return null;

    // Convert component name to package name convention
    const packageName = `@chocolate-pb/${componentName}`;

    // Check if package exists in dependencies
    const dependencies = { ...this.packageJson.dependencies, ...this.packageJson.devDependencies };
    const version = dependencies[packageName];

    if (version) {
      // Package exists in package.json, default to package mode in production
      const defaultMode = this.getDefaultMode();
      return {
        mode: defaultMode,
        packageName,
        version,
        localPath: `./libs/${componentName}`
      };
    }

    // Package not found, assume local development
    return {
      mode: 'local',
      localPath: `./libs/${componentName}`,
      packageName: packageName,
      version: '0.0.0'
    };
  }

  private async loadLocalComponent(name: string, config: ComponentConfig): Promise<any> {
    // Load from workspace libs
    try {
      const module = await import(`../../../libs/${name}/src/index`);
      return module;
    } catch (error) {
      console.error(`Failed to load local component ${name}:`, error);

      // Fallback to package if local loading fails and package is available
      if (config.packageName && config.mode === 'local') {
        console.log(`Falling back to package loading for ${name}`);
        return this.loadPackageComponent(name, { ...config, mode: 'package' });
      }

      throw error;
    }
  }

  private async loadPackageComponent(name: string, config: ComponentConfig): Promise<any> {
    // Load from npm package
    try {
      const module = await import(config.packageName!);
      return module;
    } catch (error) {
      console.error(`Failed to load package component ${config.packageName}:`, error);

      // Fallback to local if package loading fails and local path is available
      if (config.localPath && config.mode === 'package') {
        console.log(`Falling back to local loading for ${name}`);
        return this.loadLocalComponent(name, { ...config, mode: 'local' });
      }

      throw error;
    }
  }

  private getDefaultMode(): 'local' | 'package' {
    const env = process.env['NODE_ENV'] || 'development';

    // Check manifest for environment-specific defaults
    if (this.manifest?.environments[env]?.defaultMode) {
      return this.manifest.environments[env].defaultMode;
    }

    // Default behavior: local in development, package in production
    return env === 'production' ? 'package' : 'local';
  }

  // Utility method to check what components are available
  async getAvailableComponents(): Promise<string[]> {
    await this.loadManifest();
    await this.loadPackageJson();

    const components = new Set<string>();

    // Add components from manifest
    if (this.manifest) {
      Object.keys(this.manifest.components).forEach(name => components.add(name));
    }

    // Add components from package.json (if they follow @chocolate-pb/component-* pattern)
    if (this.packageJson) {
      const dependencies = { ...this.packageJson.dependencies, ...this.packageJson.devDependencies };
      Object.keys(dependencies)
        .filter(pkg => pkg.startsWith('@chocolate-pb/component-'))
        .map(pkg => pkg.replace('@chocolate-pb/component-', ''))
        .forEach(name => components.add(name));
    }

    return Array.from(components);
  }
}
```

### Step 5: Update Component Wrapper

The `DynamicWrapperComponent` implements a **mediator pattern** that acts as a bridge between Angular's routing system and React components. This pattern provides decoupling (React components don't need to know about Angular), reusability (same wrapper works for all components), and dynamic loading capabilities.

**Flow**: Angular Route → Route Component → DynamicWrapper → ComponentLoaderService → React Component

Replace the existing component wrapper to use the new loader service:

**`src/app/components/dynamic-wrapper/dynamic-wrapper.component.ts`**

```typescript
import {
  Component,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  Input
} from '@angular/core';
import { ComponentLoaderService } from '../../services/component-loader.service';

// Define a type for the mount function
type MountFn = (el: HTMLElement) => () => void;

@Component({
  selector: 'app-dynamic-wrapper',
  standalone: true,
  imports: [],
  template: '<div #componentRoot class="component-container"></div>',
  styles: [`
    .component-container {
      width: 100%;
      height: 100%;
      min-height: 500px;
    }
  `]
})
export class DynamicWrapperComponent implements AfterViewInit, OnDestroy {
  @ViewChild('componentRoot', { static: true }) componentRoot!: ElementRef;
  @Input({ required: true }) componentName!: string;

  private unmount?: () => void;

  constructor(private componentLoader: ComponentLoaderService) {}

  async ngAfterViewInit() {
    try {
      // Load component based on manifest configuration
      const module = await this.componentLoader.loadComponent(this.componentName);
      const mount: MountFn = module.mount;

      // Mount the component
      this.unmount = mount(this.componentRoot.nativeElement);
    } catch (error) {
      console.error(`Failed to load component: ${this.componentName}`, error);
      // Show fallback content
      this.componentRoot.nativeElement.innerHTML = `
        <div style="padding: 2rem; text-align: center; color: #666;">
          <p>Unable to load component: \${this.componentName}</p>
          <p>Check the component manifest configuration.</p>
        </div>
      `;
    }
  }

  ngOnDestroy() {
    if (this.unmount) {
      this.unmount();
    }
  }
}
```

### Step 6: Update Routing Configuration

The route config for each component requires the `app-dynamic-wrapper` tag to be used as the element name. This could be optimized/wrapped further, but best to leave the config explicit here as we learn more about the needs of the apps and libs.

**`src/app/app.routes.ts` (updated)**

```typescript
import { Routes } from '@angular/router';
import { DynamicWrapperComponent } from './components/dynamic-wrapper/dynamic-wrapper.component';

// Create route components that pass the component name
@Component({
  selector: 'app-component-a-route',
  standalone: true,
  imports: [DynamicWrapperComponent],
  template: '<app-dynamic-wrapper componentName="component-a"></app-dynamic-wrapper>'
})
export class ComponentARouteComponent {}

@Component({
  selector: 'app-component-b-route',
  standalone: true,
  imports: [DynamicWrapperComponent],
  template: '<app-dynamic-wrapper componentName="component-b"></app-dynamic-wrapper>'
})
export class ComponentBRouteComponent {}

export const routes: Routes = [
  { path: '', redirectTo: '/component-a', pathMatch: 'full' },
  { path: 'component-a', component: ComponentARouteComponent },
  { path: 'component-b', component: ComponentBRouteComponent },
  { path: '**', redirectTo: '/component-a' }
];
```

## Configuration and Commands

### Default Behavior (No Configuration)
```bash
# Install and run - automatically detects components from package.json
npm install
ng serve
```

Result:
- Components in `package.json` dependencies use package mode in production, local in development
- Components not in `package.json` default to local mode
- No manifest file required

### Explicit Manifest Configuration

Create `src/component-manifest.json`:
```json
{
  "components": {
    "component-a": { "mode": "local" },
    "component-b": {
      "mode": "package",
      "packageName": "@chocolate-pb/component-b",
      "version": "^2.1.0"
    },
    "component-c": {
      "mode": "package",
      "packageName": "@chocolate-pb/component-c",
      "version": "git+https://github.com/org/component-c.git#main"
    }
  },
  "environments": {
    "development": { "defaultMode": "local" },
    "production": { "defaultMode": "package" }
  }
}
```

### Package.json Configuration
```json
{
  "dependencies": {
    "@chocolate-pb/component-a": "^1.2.0",
    "@chocolate-pb/component-b": "^2.1.0",
    "@chocolate-pb/component-c": "git+https://github.com/org/component-c.git#main"
  }
}
```

### Command Examples

#### Development Mode Commands
```bash
# Use local components (default in development)
NODE_ENV=development ng serve

# Force package mode in development
NODE_ENV=development COMPONENT_MODE=package ng serve

# Use specific manifest file
MANIFEST_PATH=./custom-manifest.json ng serve
```

#### Production Mode Commands
```bash
# Use packages (default in production)
NODE_ENV=production ng build

# Force local mode in production
NODE_ENV=production COMPONENT_MODE=local ng build

# Build with specific component versions
NODE_ENV=production ng build --configuration=production
```

#### Component Management Commands
```bash
# Install git dependency
npm install git+https://github.com/org/component-c.git#main

# Update git dependency to latest
npm update @chocolate-pb/component-c

# Lock to specific commit
npm install git+https://github.com/org/component-c.git#a1b2c3d

# Switch component to local development
npm uninstall @chocolate-pb/component-a
# Component automatically falls back to local mode

# Publish local component
cd libs/component-a
npm run build
npm version patch
npm publish

# Install published component
npm install @chocolate-pb/component-a@latest
```

#### Mixed Mode Examples
```bash
# Development: some local, some packages
cat > src/component-manifest.json << EOF
{
  "components": {
    "component-a": { "mode": "local" },
    "component-b": { "mode": "package" },
    "component-c": { "mode": "package" }
  }
}
EOF
ng serve

# Test production setup locally
NODE_ENV=production ng serve --configuration=development

# Build with all packages
rm src/component-manifest.json
NODE_ENV=production ng build
```

### Environment Variable Configuration
```bash
# Set default mode
export COMPONENT_DEFAULT_MODE=local
ng serve

# Set manifest path
export COMPONENT_MANIFEST_PATH=./config/components.json
ng serve

# Override specific component
export COMPONENT_A_MODE=package
export COMPONENT_B_MODE=local
ng serve

# Debug component loading
export COMPONENT_DEBUG=true
ng serve
```

### URL Structure
- `http://localhost:4200/` → Redirects to `/component-a`
- `http://localhost:4200/component-a` → Loads Component A
- `http://localhost:4200/component-b` → Loads Component B
- `http://localhost:4200/component-c` → Loads Component C

## Technical Implementation

### Component Loading Flow
1. Angular routes to component path
2. DynamicWrapperComponent calls ComponentLoaderService
3. Service checks manifest.json, then package.json, then defaults
4. Service imports module from determined source
5. Service calls component's mount() function
6. React component renders in DOM element

### Error Handling
- Local load fails → try package load
- Package load fails → try local load (if available)
- Both fail → show error message
- Missing component → show not found message

### Build Process
- Development: `ng serve` compiles local components in watch mode
- Production: `ng build` uses installed packages or built components
- Component publishing: `npm run build` in component directory creates dist/

### File Structure
```
chocolate-in-pb/
├── src/
│   ├── app/
│   │   ├── services/component-loader.service.ts
│   │   ├── components/dynamic-wrapper/
│   │   └── navbar/
│   └── component-manifest.json (optional)
├── libs/
│   ├── component-a/src/index.tsx
│   ├── component-b/src/index.tsx
│   └── shared/
└── package.json
```

### Component Interface
All components must export:
```typescript
export const mount = (element: HTMLElement): (() => void) => {
  // Mount logic
  return () => {
    // Unmount logic
  };
};
```

### Configuration Resolution

#### Priority Order
1. `component-manifest.json` explicit configuration
2. `package.json` dependencies auto-detection
3. Environment defaults (local in dev, package in prod)
4. Runtime fallbacks (local ↔ package)

#### Environment Detection
```typescript
NODE_ENV=development → default: local mode
NODE_ENV=production → default: package mode
```

#### Package Detection
Components matching `@chocolate-pb/component-*` in package.json are auto-configured:
- Git dependencies: `git+https://github.com/org/repo.git#branch`
- NPM versions: `^1.2.0`
- Local paths: `file:./libs/component-name`

### Loading Scenarios

#### Scenario 1: No Configuration
```bash
# No manifest, no packages installed
ng serve
# → All components load from libs/ (local mode)
```

#### Scenario 2: Package Dependencies
```json
// package.json
{
  "dependencies": {
    "@chocolate-pb/component-a": "^1.0.0"
  }
}
```
```bash
NODE_ENV=development ng serve  # → component-a: local, others: local
NODE_ENV=production ng build   # → component-a: package, others: local
```

#### Scenario 3: Git Dependencies
```json
{
  "dependencies": {
    "@chocolate-pb/component-c": "git+https://github.com/org/component-c.git#main"
  }
}
```
```bash
ng serve  # → component-c loads from installed git package
```

#### Scenario 4: Mixed Configuration
```json
// component-manifest.json
{
  "components": {
    "component-a": { "mode": "local" },
    "component-b": { "mode": "package" }
  }
}
```
```bash
ng serve  # → explicit configuration overrides defaults
```

## Working with External Git Repositories

### Component C from Separate Repository

For components maintained in separate repositories (e.g., by external teams), you can integrate them using git dependencies:

#### Setup for External Component

**1. Install Component from Git Repository:**
```bash
# Install from main branch
npm install git+https://github.com/your-org/component-c.git#main

# Or install from specific branch/tag
npm install git+https://github.com/your-org/component-c.git#feature/new-ui
npm install git+https://github.com/your-org/component-c.git#v1.0.0
```

**2. Package.json Configuration:**
```json
{
  "dependencies": {
    "@chocolate-pb/component-a": "^1.2.0",
    "@chocolate-pb/component-b": "^2.1.0",
    "@chocolate-pb/component-c": "git+https://github.com/your-org/component-c.git#main"
  }
}
```

**3. Component Manifest Override (Optional):**
```json
{
  "components": {
    "component-a": { "mode": "local" },
    "component-b": { "mode": "local" },
    "component-c": {
      "mode": "package",
      "packageName": "@chocolate-pb/component-c",
      "version": "git+https://github.com/your-org/component-c.git#main",
      "description": "External team component from git main"
    }
  }
}
```

#### External Repository Structure

The external component repository should follow the same structure:

**`component-c/package.json`**
```json
{
  "name": "@chocolate-pb/component-c",
  "version": "1.0.0",
  "main": "dist/index.js",
  "module": "dist/index.esm.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "build": "rsbuild build --lib",
    "dev": "rsbuild dev --lib",
    "prepublishOnly": "npm run build"
  },
  "peerDependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  }
}
```

**`component-c/src/index.tsx`**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';

export const ComponentC: React.FC = () => {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Component C - External Repository</h1>
      <p>This component is loaded from a separate git repository!</p>
      <div style={{
        background: 'linear-gradient(45deg, #10b981, #3b82f6)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginTop: '1rem'
      }}>
        External Team Feature
      </div>
    </div>
  );
};

// Mount function for Angular integration
export const mount = (element: HTMLElement): (() => void) => {
  const root = ReactDOM.createRoot(element);
  root.render(
    <React.StrictMode>
      <ComponentC />
    </React.StrictMode>
  );

  return () => root.unmount();
};

export default ComponentC;
```

#### Development Workflow with External Components

**1. Update Component C from Git:**
```bash
# Pull latest changes from main branch
npm update @chocolate-pb/component-c

# Or reinstall to get latest commit
npm uninstall @chocolate-pb/component-c
npm install git+https://github.com/your-org/component-c.git#main
```

**2. Lock to Specific Commit (for stability):**
```bash
# Install specific commit hash
npm install git+https://github.com/your-org/component-c.git#a1b2c3d4e5f6

# Update package.json with commit hash
{
  "dependencies": {
    "@chocolate-pb/component-c": "git+https://github.com/your-org/component-c.git#a1b2c3d4e5f6"
  }
}
```

**3. Add Component C Route:**
```typescript
// Update app.routes.ts
@Component({
  selector: 'app-component-c-route',
  standalone: true,
  imports: [DynamicWrapperComponent],
  template: '<app-dynamic-wrapper componentName="component-c"></app-dynamic-wrapper>'
})
export class ComponentCRouteComponent {}

export const routes: Routes = [
  { path: '', redirectTo: '/component-a', pathMatch: 'full' },
  { path: 'component-a', component: ComponentARouteComponent },
  { path: 'component-b', component: ComponentBRouteComponent },
  { path: 'component-c', component: ComponentCRouteComponent },
  { path: '**', redirectTo: '/component-a' }
];
```

**4. Update Navbar:**
```html
<!-- navbar.component.html -->
<div class="nav-buttons">
  <button class="nav-button" [class.active]="isActive('/component-a')" (click)="navigateTo('/component-a')">
    Component A
  </button>
  <button class="nav-button" [class.active]="isActive('/component-b')" (click)="navigateTo('/component-b')">
    Component B
  </button>
  <button class="nav-button" [class.active]="isActive('/component-c')" (click)="navigateTo('/component-c')">
    Component C
  </button>
</div>
```

### Git Dependency Management

#### Install Commands
```bash
# Install from branch
npm install git+https://github.com/org/component-c.git#main

# Install from tag
npm install git+https://github.com/org/component-c.git#v1.0.0

# Install from commit
npm install git+https://github.com/org/component-c.git#a1b2c3d
```

#### Update Commands
```bash
# Update to latest commit
npm update @chocolate-pb/component-c

# Reinstall from branch
npm uninstall @chocolate-pb/component-c
npm install git+https://github.com/org/component-c.git#main
```

### Deployment Strategy

#### Development
```json
{
  "dependencies": {
    "@chocolate-pb/component-a": "workspace (local)",
    "@chocolate-pb/component-b": "workspace (local)",
    "@chocolate-pb/component-c": "git+https://github.com/org/component-c.git#main"
  }
}
```

#### Staging
```json
{
  "dependencies": {
    "@chocolate-pb/component-a": "^1.2.0-beta.1",
    "@chocolate-pb/component-b": "workspace (local)",
    "@chocolate-pb/component-c": "git+https://github.com/org/component-c.git#v1.0.0"
  }
}
```

#### Production
```json
{
  "dependencies": {
    "@chocolate-pb/component-a": "^1.2.0",
    "@chocolate-pb/component-b": "^2.1.0",
    "@chocolate-pb/component-c": "^1.0.0"
  }
}
```

## Implementation Steps

1. Set up workspace structure with libs/ directories
2. Implement ComponentLoaderService with fallback logic
3. Create DynamicWrapperComponent for mounting React components
4. Configure routing to use dynamic wrapper
5. Add manifest.json support (optional)
6. Set up component publishing pipeline
7. Configure external git dependencies

## Next Features

Includes: routing, views, rendering root, isolated DOM elements like modals/drawers/toasts

App should use provider patterns, non-framework components that manage routes/UI interactions so that both React and Angular components can access and change the routes, etc and the data loading stays in sync

These are important because it is about using a consistent state and app framework to display the multiple sub-app/components.