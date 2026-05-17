import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { Project } from '../../../core/models/project.model';
import { ProjectFormComponent } from '../project-form/project-form.component';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <div class="page-header">
      <h1>Projets</h1>
      @if (isChef) {
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Nouveau Projet
        </button>
      }
    </div>
    <div class="projects-grid">
      @for (project of projects; track project.id) {
        <mat-card class="project-card">
          <mat-card-header>
            <mat-card-title>{{ project.name }}</mat-card-title>
            <mat-card-subtitle>{{ project.client }}</mat-card-subtitle>
            <mat-chip class="status-chip" [class]="project.status">{{ statusLabel(project.status) }}</mat-chip>
          </mat-card-header>
          <mat-card-content>
            <p>{{ project.description }}</p>
            <div class="project-meta">
              <span><mat-icon>euro</mat-icon> {{ project.contractAmount | number:'1.0-0' }} €</span>
              <span><mat-icon>calendar_today</mat-icon> {{ project.startDate | date:'dd/MM/yyyy' }} → {{ project.endDate | date:'dd/MM/yyyy' }}</span>
            </div>
            <p><strong>{{ project.phases?.length ?? 0 }} phase(s)</strong></p>
          </mat-card-content>
          <mat-card-actions>
            <a mat-button color="primary" [routerLink]="['/projects', project.id]">
              <mat-icon>visibility</mat-icon> Détail
            </a>
            @if (isChef) {
              <button mat-button (click)="openForm(project)"><mat-icon>edit</mat-icon> Modifier</button>
              <button mat-button color="warn" (click)="delete(project)"><mat-icon>delete</mat-icon></button>
            }
          </mat-card-actions>
        </mat-card>
      }
      @empty {
        <mat-card>
          <mat-card-content>
            <p style="text-align:center; color: #888">Aucun projet. Créez votre premier projet.</p>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
    .project-card { cursor: pointer; }
    .project-meta { display: flex; gap: 16px; flex-wrap: wrap; color: #666; font-size: 14px; margin: 8px 0; }
    .project-meta span { display: flex; align-items: center; gap: 4px; }
    .project-meta mat-icon { font-size: 16px; height: 16px; width: 16px; }
    .status-chip { margin-left: auto; }
    .en_cours { background: #e3f2fd; color: #1565c0; }
    .planifie { background: #f3e5f5; color: #6a1b9a; }
    .termine { background: #e8f5e9; color: #2e7d32; }
    .suspendu { background: #fbe9e7; color: #bf360c; }
  `]
})
export class ProjectListComponent implements OnInit {
  private svc = inject(ProjectService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  projects: Project[] = [];
  get isChef() { return this.auth.isChefProjet; }

  ngOnInit() { this.load(); }

  load() {
    this.svc.getAll().subscribe(p => this.projects = p);
  }

  statusLabel(s: string) {
    return { planifie: 'Planifié', en_cours: 'En cours', termine: 'Terminé', suspendu: 'Suspendu' }[s] ?? s;
  }

  openForm(project?: Project) {
    const ref = this.dialog.open(ProjectFormComponent, { width: '600px', data: project });
    ref.afterClosed().subscribe(result => { if (result) this.load(); });
  }

  delete(project: Project) {
    if (!confirm(`Supprimer "${project.name}" ?`)) return;
    this.svc.delete(project.id).subscribe(() => {
      this.snack.open('Projet supprimé', 'OK', { duration: 3000 });
      this.load();
    });
  }
}
