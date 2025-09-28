import { Injectable } from '@angular/core';

interface ComponentConfig {
  mode: 'local' | 'package';
  localPath?: string;
  packageName?: string;
  version?: string;
}

interface ComponentManifest {
  version: string;
  components: Record<string, ComponentConfig>;
  environments: Record<string, { defaultMode: 'local' | 'package' }>;
}


@Injectable({
  providedIn: 'root'
})
export class ComponentLoaderService {
  private manifest: ComponentManifest | null = null;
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


  private getComponentConfig(componentName: string): ComponentConfig | null {
    // First check if component is defined in manifest
    if (this.manifest?.components[componentName]) {
      return this.manifest.components[componentName];
    }

    // Component not found in manifest
    return null;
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

  private getDefaultMode(): 'local' | 'package' {
    // Use Angular's environment detection instead of process.env
    const isProduction = typeof (globalThis as any).ng === 'undefined' ||
                        (globalThis as any).ng?.getContext === undefined;

    // Check manifest for environment-specific defaults
    const env = isProduction ? 'production' : 'development';
    if (this.manifest?.environments[env]?.defaultMode) {
      return this.manifest.environments[env].defaultMode;
    }

    // Default behavior: local in development, package in production
    return isProduction ? 'package' : 'local';
  }

  async loadComponent(componentName: string): Promise<any> {
    await this.loadManifest();

    if (!this.manifest) {
      throw new Error('Component manifest not found. Please ensure component-manifest.json exists.');
    }

    // Get config from manifest
    const config = this.getComponentConfig(componentName);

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
      console.log(`Attempting to load local component: ${name}`);
      const module = await import(/* @vite-ignore */ `../../libs/${name}/src/index.tsx`);
      console.log(`Successfully loaded local component: ${name}`);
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
      console.log(`Attempting to load package component: ${config.packageName}`);
      const module = await import(/* @vite-ignore */ config.packageName!);
      console.log(`Successfully loaded package component: ${config.packageName}`);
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

  // Utility method to check what components are available
  async getAvailableComponents(): Promise<string[]> {
    await this.loadManifest();

    if (!this.manifest) {
      return [];
    }

    return Object.keys(this.manifest.components);
  }
}