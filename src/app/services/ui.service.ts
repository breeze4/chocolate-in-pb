import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ToastConfig {
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class UiService {
  public readonly toast$ = new Subject<ToastConfig>();

  public showToast(config: ToastConfig): void {
    this.toast$.next(config);
  }
}