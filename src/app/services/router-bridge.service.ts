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