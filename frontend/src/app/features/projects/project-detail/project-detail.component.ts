import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../../core/services/project.service';
import { PhaseService } from '../../../core/services/phase.service';
import { AuthService } from '../../../core/services/auth.service';
import { Project, Phase, Activity } from '../../../core/models/project.model';
import { PhaseFormComponent } from '../../phases/phase-form/phase-form.component';
import { ActivityFormComponent } from '../../activities/activity-form/activity-form.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatTabsModule, MatCardModule, MatButtonModule, MatIconModule, MatExpansionModule, MatChipsModule],
  template: `
    <div class="page-header">
      <div>
        <h1>{{ project?.name }}</h1>
        <p class="subtitle">Client: {{ project?.client }} | Montant: {{ project?.contractAmount | number:'1.0-0' }} €</p>
      </div>
      <div class="header-actions">
        @if (isChef) {
          <button mat-raised-button color="primary" (click)="addPhase()">
            <mat-icon>add</mat-icon> Ajouter une Phase
          </button>
        }
        <a mat-stroked-button [routerLink]="['/projects', projectId, 'reports']">
          <mat-icon>bar_chart</mat-icon> Rapports
        </a>
        <a mat-stroked-button [routerLink]="['/projects', projectId, 'estimations']">
          <mat-icon>assessment</mat-icon> Estimations
        </a>
      </div>
    </div>

    <div class="project-info-cards">
      <mat-card>
        <mat-card-content>
          <div class="info-row">
            <span class="label">Statut</span>
            <mat-chip [class]="project?.status">{{ statusLabel(project?.status) }}</mat-chip>
          </div>
          <div class="info-row"><span class="label">Début</span><span>{{ project?.startDate | date:'dd/MM/yyyy' }}</span></div>
          <div class="info-row"><span class="label">Fin</span><span>{{ project?.endDate | date:'dd/MM/yyyy' }}</span></div>
          <div class="info-row"><span class="label">Chef de Projet</span><span>{{ project?.projectManager }}</span></div>
        </mat-card-content>
      </mat-card>
    </div>

    <h2>Phases ({{ project?.phases?.length ?? 0 }})</h2>

    @for (phase of project?.phases; track phase.id) {
      <mat-expansion-panel class="phase-panel">
        <mat-expansion-panel-header>
          <mat-panel-title>{{ phase.name }}</mat-panel-title>
          <mat-panel-description>
            {{ phase.activities?.length ?? 0 }} activité(s)
            | {{ phase.startDate | date:'dd/MM/yyyy' }} → {{ phase.endDate | date:'dd/MM/yyyy' }}
          </mat-panel-description>
        </mat-expansion-panel-header>
        <div class="phase-actions">
          @if (isChef) {
            <button mat-button color="primary" (click)="addActivity(phase)">
              <mat-icon>add</mat-icon> Ajouter Activité
            </button>
            <button mat-button (click)="editPhase(phase)"><mat-icon>edit</mat-icon> Modifier</button>
            <button mat-button color="warn" (click)="deletePhase(phase)"><mat-icon>delete</mat-icon></button>
          }
        </div>
        @for (activity of phase.activities; track activity.id) {
          <mat-card class="activity-card">
            <mat-card-header>
              <mat-card-title>{{ activity.name }}</mat-card-title>
              <mat-card-subtitle>
                {{ activity.resource?.name }} | {{ activity.startDate | date:'dd/MM/yyyy' }} → {{ activity.endDate | date:'dd/MM/yyyy' }}
              </mat-card-subtitle>
              <mat-chip [class]="activity.status" style="margin-left:auto">{{ activityStatusLabel(activity.status) }}</mat-chip>
            </mat-card-header>
            <mat-card-actions>
              <a mat-button color="primary" [routerLink]="['/activities', activity.id]">
                <mat-icon>open_in_new</mat-icon> Détail
              </a>
              @if (activity.hasImpediment) {
                <mat-chip color="warn">Empêchement</mat-chip>
              }
            </mat-card-actions>
          </mat-card>
        }
        @if (!phase.activities?.length) {
          <p class="empty-msg">Aucune activité dans cette phase.</p>
        }
      </mat-expansion-panel>
    }
    @if (!project?.phases?.length) {
      <mat-card><mat-card-content><p class="empty-msg">Aucune phase. Créez la première phase du projet.</p></mat-card-content></mat-card>
    }
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .header-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .subtitle { color: #666; margin: 4px 0 0 0; }
    .project-info-cards { margin-bottom: 24px; }
    .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
    .label { font-weight: 500; color: #555; }
    .phase-panel { margin-bottom: 12px; }
    .phase-actions { display: flex; gap: 8px; margin-bottom: 12px; }
    .activity-card { margin-bottom: 8px; }
    .empty-msg { text-align: center; color: #888; padding: 16px; }
    .en_cours { background: #e3f2fd; color: #1565c0; }
    .planifie { background: #f3e5f5; color: #6a1b9a; }
    .termine { background: #e8f5e9; color: #2e7d32; }
    .suspendu { background: #fbe9e7; color: #bf360c; }
  `]
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private projectSvc = inject(ProjectService);
  private phaseSvc = inject(PhaseService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  project: Project | null = null;
  projectId = 0;
  get isChef() { return this.auth.isChefProjet; }

  ngOnInit() {
    this.projectId = +this.route.snapshot.paramMap.get('id')!;
    this.load();
  }

  load() {
    this.projectSvc.getOne(this.projectId).subscribe(p => this.project = p);
  }

  statusLabel(s?: string) {
    return { planifie: 'Planifié', en_cours: 'En cours', termine: 'Terminé', suspendu: 'Suspendu' }[s ?? ''] ?? s;
  }

  activityStatusLabel(s: string) {
    return { planifie: 'Planifié', en_cours: 'En cours', termine: 'Terminé', suspendu: 'Suspendu' }[s] ?? s;
  }

  addPhase() {
    const ref = this.dialog.open(PhaseFormComponent, { width: '500px', data: { projectId: this.projectId } });
    ref.afterClosed().subscribe(r => { if (r) this.load(); });
  }

  editPhase(phase: Phase) {
    const ref = this.dialog.open(PhaseFormComponent, { width: '500px', data: { ...phase, projectId: this.projectId } });
    ref.afterClosed().subscribe(r => { if (r) this.load(); });
  }

  deletePhase(phase: Phase) {
    if (!confirm(`Supprimer la phase "${phase.name}" ?`)) return;
    this.phaseSvc.delete(phase.id).subscribe(() => {
      this.snack.open('Phase supprimée', 'OK', { duration: 3000 });
      this.load();
    });
  }

  addActivity(phase: Phase) {
    const ref = this.dialog.open(ActivityFormComponent, { width: '600px', data: { phaseId: phase.id, projectId: this.projectId } });
    ref.afterClosed().subscribe(r => { if (r) this.load(); });
  }
}
