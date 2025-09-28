import { Routes } from '@angular/router';
import { Component } from '@angular/core';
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
