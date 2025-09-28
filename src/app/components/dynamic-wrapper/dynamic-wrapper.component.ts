import {
  Component,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  Input
} from '@angular/core';
import { ComponentLoaderService } from '../../services/component-loader.service';
import { StateService } from '../../services/state.service';
import { RouterBridgeService } from '../../services/router-bridge.service';
import { UiService } from '../../services/ui.service';

// Define a type for the mount function
type MountFn = (el: HTMLElement, services: CoreServices) => () => void;

interface CoreServices {
  stateService: StateService;
  routerBridgeService: RouterBridgeService;
  uiService: UiService;
}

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

  constructor(
    private componentLoader: ComponentLoaderService,
    private stateService: StateService,
    private routerBridgeService: RouterBridgeService,
    private uiService: UiService
  ) {}

  async ngAfterViewInit() {
    try {
      console.log(`🚀 DynamicWrapper: Starting to load component: ${this.componentName}`);

      // Prepare services object to pass to React component
      const services: CoreServices = {
        stateService: this.stateService,
        routerBridgeService: this.routerBridgeService,
        uiService: this.uiService
      };

      console.log(`🔧 DynamicWrapper: Services prepared for ${this.componentName}`);

      // Load component based on manifest configuration
      console.log(`📦 DynamicWrapper: About to load component ${this.componentName}`);
      const module = await this.componentLoader.loadComponent(this.componentName);
      console.log(`✅ DynamicWrapper: Module loaded for ${this.componentName}:`, module);

      const mount: MountFn = module.mount;
      console.log(`🔌 DynamicWrapper: Mount function found for ${this.componentName}`);

      // Mount the component
      console.log(`🎯 DynamicWrapper: Mounting ${this.componentName}`);
      this.unmount = mount(this.componentRoot.nativeElement, services);
      console.log(`🎉 DynamicWrapper: Successfully mounted ${this.componentName}`);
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