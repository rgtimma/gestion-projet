import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="sidenav-header">
          <h2>Gestion Projet</h2>
          <small>{{ user?.name }}</small>
          <small class="role-badge">{{ user?.role === 'chef_projet' ? 'Chef de Projet' : 'Consultant' }}</small>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/projects" routerLinkActive="active-link">
            <mat-icon matListItemIcon>folder</mat-icon>
            <span matListItemTitle>Projets</span>
          </a>
          @if (isChef) {
            <a mat-list-item routerLink="/resources" routerLinkActive="active-link">
              <mat-icon matListItemIcon>people</mat-icon>
              <span matListItemTitle>Ressources</span>
            </a>
          }
        </mat-nav-list>
        <div class="sidenav-footer">
          <button mat-button (click)="logout()" class="logout-btn">
            <mat-icon>logout</mat-icon> Déconnexion
          </button>
        </div>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <span>{{ title }}</span>
        </mat-toolbar>
        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100vh; }
    .sidenav { width: 240px; background: #1a237e; color: white; display: flex; flex-direction: column; }
    .sidenav-header { padding: 24px 16px; border-bottom: 1px solid rgba(255,255,255,0.1); }
    .sidenav-header h2 { margin: 0; font-size: 18px; color: white; }
    .sidenav-header small { display: block; color: rgba(255,255,255,0.7); font-size: 12px; }
    .role-badge { background: rgba(255,255,255,0.2); padding: 2px 8px; border-radius: 12px; margin-top: 4px; }
    .sidenav-footer { margin-top: auto; padding: 16px; border-top: 1px solid rgba(255,255,255,0.1); }
    .logout-btn { color: white; width: 100%; }
    .active-link { background: rgba(255,255,255,0.1) !important; }
    mat-nav-list a { color: white !important; }
    mat-nav-list mat-icon { color: rgba(255,255,255,0.7); }
    .content { padding: 24px; }
    mat-toolbar { box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  `]
})
export class ShellComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  get user() { return this.auth.currentUser; }
  get isChef() { return this.auth.isChefProjet; }
  get title() { return 'Tableau de Bord'; }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
