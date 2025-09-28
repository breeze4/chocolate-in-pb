import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

export interface AppState {
  currentUser: { id: string; name: string } | null;
  isLoading: boolean;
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

  // Loading state mutator
  public setLoading(isLoading: boolean): void {
    this.state$.next({ ...this.state$.value, isLoading });
  }
}