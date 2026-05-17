import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { EstimationService } from '../../core/services/estimation.service';
import { PhaseService } from '../../core/services/phase.service';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Estimation, Phase } from '../../core/models/project.model';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-estimations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTableModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule],
  template: `
    <h1>Estimations</h1>
    @if (isChef) {
      <mat-card class="form-card">
        <mat-card-header><mat-card-title>Ajouter une estimation</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="save()" class="inline-form">
            <mat-form-field appearance="outline">
              <mat-label>Phase</mat-label>
              <mat-select formControlName="phaseId">
                @for (p of phases; track p.id) {
                  <mat-option [value]="p.id">{{ p.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Ressource</mat-label>
              <mat-select formControlName="resourceId">
                @for (u of users; track u.id) {
                  <mat-option [value]="u.id">{{ u.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Jours estimés</mat-label>
              <input matInput formControlName="estimatedDays" type="number" step="0.5">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Notes</mat-label>
              <input matInput formControlName="notes">
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Ajouter</button>
          </form>
        </mat-card-content>
      </mat-card>
    }

    <mat-card>
      <table mat-table [dataSource]="estimations" class="full-table">
        <ng-container matColumnDef="phase"><th mat-header-cell *matHeaderCellDef>Phase</th><td mat-cell *matCellDef="let e">{{ e.phase?.name }}</td></ng-container>
        <ng-container matColumnDef="resource"><th mat-header-cell *matHeaderCellDef>Ressource</th><td mat-cell *matCellDef="let e">{{ e.resource?.name }}</td></ng-container>
        <ng-container matColumnDef="role"><th mat-header-cell *matHeaderCellDef>Rôle</th><td mat-cell *matCellDef="let e">{{ e.resource?.role === 'chef_projet' ? 'Chef' : 'Consultant' }}</td></ng-container>
        <ng-container matColumnDef="days"><th mat-header-cell *matHeaderCellDef>Jours</th><td mat-cell *matCellDef="let e">{{ e.estimatedDays | number:'1.1-1' }}</td></ng-container>
        <ng-container matColumnDef="cost"><th mat-header-cell *matHeaderCellDef>Coût estimé</th><td mat-cell *matCellDef="let e">{{ (e.estimatedDays * e.resource?.dailyRate) | number:'1.0-0' }} €</td></ng-container>
        <ng-container matColumnDef="notes"><th mat-header-cell *matHeaderCellDef>Notes</th><td mat-cell *matCellDef="let e">{{ e.notes }}</td></ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let e">
            @if (isChef) {
              <button mat-icon-button color="warn" (click)="delete(e)"><mat-icon>delete</mat-icon></button>
            }
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>

      <!-- Summary by phase -->
      <div class="summary">
        <h3>Résumé par phase</h3>
        @for (s of summary; track s.phaseName) {
          <div class="summary-row">
            <span>{{ s.phaseName }}</span>
            <span>{{ s.totalDays | number:'1.1-1' }} j</span>
            <span>{{ s.totalCost | number:'1.0-0' }} €</span>
          </div>
        }
        <div class="summary-row total">
          <span>TOTAL</span>
          <span>{{ totalDays | number:'1.1-1' }} j</span>
          <span>{{ totalCost | number:'1.0-0' }} €</span>
        </div>
      </div>
    </mat-card>
  `,
  styles: [`
    h1 { margin-bottom: 24px; }
    .form-card { margin-bottom: 16px; }
    .inline-form { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
    .full-table { width: 100%; }
    .summary { padding: 16px; border-top: 2px solid #eee; margin-top: 16px; }
    .summary-row { display: flex; justify-content: space-between; padding: 8px; border-bottom: 1px solid #f5f5f5; }
    .total { font-weight: bold; background: #f5f5f5; }
  `]
})
export class EstimationsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(EstimationService);
  private phaseSvc = inject(PhaseService);
  private userSvc = inject(UserService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  estimations: Estimation[] = [];
  phases: Phase[] = [];
  users: User[] = [];
  projectId = 0;
  cols = ['phase', 'resource', 'role', 'days', 'cost', 'notes', 'actions'];

  get isChef() { return this.auth.isChefProjet; }

  form = this.fb.group({
    phaseId: [null as number | null, Validators.required],
    resourceId: [null as number | null, Validators.required],
    estimatedDays: [0, [Validators.required, Validators.min(0.5)]],
    notes: [''],
  });

  get summary() {
    const byPhase: Record<string, { phaseName: string; totalDays: number; totalCost: number }> = {};
    this.estimations.forEach(e => {
      const name = e.phase?.name ?? 'Sans phase';
      if (!byPhase[name]) byPhase[name] = { phaseName: name, totalDays: 0, totalCost: 0 };
      byPhase[name].totalDays += +e.estimatedDays;
      byPhase[name].totalCost += +e.estimatedDays * +(e.resource?.dailyRate ?? 0);
    });
    return Object.values(byPhase);
  }

  get totalDays() { return this.estimations.reduce((s, e) => s + +e.estimatedDays, 0); }
  get totalCost() { return this.estimations.reduce((s, e) => s + +e.estimatedDays * +(e.resource?.dailyRate ?? 0), 0); }

  ngOnInit() {
    this.projectId = +this.route.snapshot.paramMap.get('id')!;
    this.phaseSvc.getByProject(this.projectId).subscribe(p => this.phases = p);
    this.userSvc.getAll().subscribe(u => this.users = u);
    this.load();
  }

  load() {
    this.svc.getByProject(this.projectId).subscribe(e => this.estimations = e);
  }

  save() {
    if (this.form.invalid) return;
    this.svc.create({ ...this.form.value as any, projectId: this.projectId }).subscribe(() => {
      this.form.reset();
      this.load();
    });
  }

  delete(e: Estimation) {
    this.svc.delete(e.id).subscribe(() => this.load());
  }
}
