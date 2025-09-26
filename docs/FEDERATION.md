# Chocolate in PB - Hybrid Component Architecture

The chocolate-in-pb application uses a hybrid micro-frontend approach that combines local development efficiency with production flexibility. Instead of running multiple build processes, this architecture provides:

- **Single Build Process**: One unified development server for all components
- **Manifest-Driven Loading**: Local manifest controls whether components are loaded locally or from versioned packages
- **NPM Package Distribution**: Components published as versioned npm packages for production
- **Flexible Deployment**: Switch between local and remote loading without code changes

## Architecture Overview

### Angular Shell (Host): `chocolate-in-pb`
- **Main Application**: Angular 17 with standalone components architecture
- **Navbar Component**: Fixed navigation bar with "Chocolate in PB" branding and toggle buttons
- **Router Configuration**: Handles navigation between `/component-a` and `/component-b` routes
- **Component Loader**: Dynamic loading system that uses manifest configuration
- **Styling**: Uses Angular's gradient color scheme with responsive design

### Component Packages
Instead of separate micro-frontends, components are built as packages:
- **@chocolate-pb/component-a**: Publishable npm package with React Component A
- **@chocolate-pb/component-b**: Publishable npm package with React Component B
- **Local Development**: Components built as local modules in the workspace
- **Production**: Components loaded from versioned npm packages

### Manifest-Driven Loading
A local manifest (`component-manifest.json`) controls loading behavior:
- **Local Mode**: Components loaded from local workspace modules
- **Package Mode**: Components loaded from installed npm packages
- **Version Pinning**: Specify exact versions for production builds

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

### Step 2: Component Manifest Configuration

Create `component-manifest.json` to control component loading:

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

@Injectable({
  providedIn: 'root'
})
export class ComponentLoaderService {
  private manifest: ComponentManifest | null = null;

  async loadManifest(): Promise<void> {
    try {
      const response = await fetch('/component-manifest.json');
      this.manifest = await response.json();
    } catch (error) {
      console.error('Failed to load component manifest:', error);
      throw error;
    }
  }

  async loadComponent(componentName: string): Promise<any> {
    if (!this.manifest) {
      await this.loadManifest();
    }

    const config = this.manifest!.components[componentName];
    if (!config) {
      throw new Error(`Component ${componentName} not found in manifest`);
    }

    const mode = config.mode || this.getDefaultMode();

    if (mode === 'local') {
      return this.loadLocalComponent(componentName, config);
    } else {
      return this.loadPackageComponent(componentName, config);
    }
  }

  private async loadLocalComponent(name: string, config: ComponentConfig): Promise<any> {
    // Load from workspace libs
    try {
      const module = await import(`../../../libs/${name}/src/index`);
      return module;
    } catch (error) {
      console.error(`Failed to load local component ${name}:`, error);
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
      throw error;
    }
  }

  private getDefaultMode(): 'local' | 'package' {
    const env = process.env['NODE_ENV'] || 'development';
    return this.manifest?.environments[env]?.defaultMode || 'local';
  }
}

### Step 5: Update Component Wrapper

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
          <p>Unable to load component: ${this.componentName}</p>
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

## Development Workflow

### New Hybrid Approach - Single Build Process

**1. Local Development (Default):**
```bash
# Install dependencies for all workspace packages
npm install

# Start the unified development server
nx serve shell
# OR
ng serve
```

This single command:
- Serves the Angular shell on `http://localhost:4200`
- Builds local component packages in watch mode
- Loads components from local workspace (as specified in manifest)

### Component Publishing Workflow

**1. Build Component Package:**
```bash
# Build specific component for publishing
nx build component-a --prod
# OR
cd libs/component-a && npm run build
```

**2. Publish to NPM:**
```bash
cd libs/component-a
npm version patch  # or minor/major
npm run publish:npm
```

**3. Update Manifest for Production:**
```json
{
  "components": {
    "component-a": {
      "mode": "package",
      "packageName": "@chocolate-pb/component-a",
      "version": "^1.2.1"
    }
  }
}
```

**4. Install and Use Published Package:**
```bash
npm install @chocolate-pb/component-a@^1.2.1
ng serve  # Now loads from published package
```

### Environment-Specific Loading

**Development Environment:**
```bash
NODE_ENV=development ng serve
# Loads components from local workspace by default
```

**Production Environment:**
```bash
NODE_ENV=production ng build
# Loads components from published npm packages by default
```

### URL Structure
- `http://localhost:4200/` → Redirects to `/component-a`
- `http://localhost:4200/component-a` → Loads Component A (local or package)
- `http://localhost:4200/component-b` → Loads Component B (local or package)

## Benefits of This Hybrid Architecture

### Development Benefits
- **Single Build Process**: Only one command needed for development
- **Unified Workspace**: All components in one repository
- **Fast Development**: No waiting for multiple dev servers
- **Consistent Tooling**: Same build system for all components
- **Immediate Feedback**: Changes reflected instantly across all components

### Production Benefits
- **Version Control**: Precise control over component versions
- **Independent Deployment**: Components can be updated independently
- **Package Distribution**: Standard npm package workflow
- **Rollback Capability**: Easy to rollback to previous versions
- **Team Isolation**: Different teams can own different components

### Operational Benefits
- **Manifest-Driven**: Switch between local/remote without code changes
- **Environment Flexibility**: Different loading strategies per environment
- **Fallback Support**: Graceful handling of missing components
- **Bundle Optimization**: Choose between local bundling or separate packages
- **CI/CD Integration**: Standard npm publishing workflow

### Technical Benefits
- **Technology Agnostic**: Components can use different frameworks
- **Type Safety**: Full TypeScript support throughout
- **Modern Tooling**: Rsbuild for fast builds and dev experience
- **Code Sharing**: Shared utilities and styling across components
- **Hot Module Replacement**: Instant updates during development

## Migration Strategy

1. **Phase 1**: Convert current stub components to local packages
2. **Phase 2**: Implement manifest-driven loading system
3. **Phase 3**: Set up npm publishing workflow
4. **Phase 4**: Test package-based loading in staging
5. **Phase 5**: Deploy production with published packages

This approach eliminates the complexity of running multiple dev servers while maintaining all the benefits of micro-frontend architecture.