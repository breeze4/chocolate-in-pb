import { Routes } from '@angular/router';
import { ComponentAComponent } from './component-a/component-a.component';
import { ComponentBComponent } from './component-b/component-b.component';

export const routes: Routes = [
  { path: '', redirectTo: '/component-a', pathMatch: 'full' },
  { path: 'component-a', component: ComponentAComponent },
  { path: 'component-b', component: ComponentBComponent },
  { path: '**', redirectTo: '/component-a' }
];
