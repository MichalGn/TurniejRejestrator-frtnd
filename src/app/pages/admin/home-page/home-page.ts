import { BreakpointObserver } from '@angular/cdk/layout';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-home-page',
  imports: [MatButtonToggleModule, FormsModule, MatSidenavModule, MatListModule, MatIconModule, RouterModule,
            MatSidenavModule, MatToolbarModule, MatIconModule, MatListModule, MatButtonModule,
  ],
  
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss'
})
export class HomePage {
  isHandset = false;
  private destroy$ = new Subject<void>();

  constructor(private bp: BreakpointObserver) {
    this.bp.observe(['(max-width: 900px)'])
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => this.isHandset = state.matches);
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }
}
