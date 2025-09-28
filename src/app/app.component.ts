import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NavbarComponent } from './navbar/navbar.component';
import { UiService } from './services/ui.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'chocolate-in-pb';
  private destroy$ = new Subject<void>();

  constructor(private uiService: UiService) {}

  ngOnInit() {
    this.uiService.toast$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(config => {
      // Temporary implementation using console.log
      console.log(`Toast [${config.type}]: ${config.message}`);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
