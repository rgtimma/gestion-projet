import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ActivityService } from '../../../core/services/activity.service';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-activity-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCheckboxModule],
  template: `
    <h2 mat-dialog-title>{{ data?.id ? 'Modifier' : 'Nouvelle' }} Activité/Mission</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">
        <mat-form-field appearance="outline" class="full-col">
          <mat-label>Nom de la mission</mat-label>
          <input matInput formControlName="name">
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-col">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="2"></textarea>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Ressource assignée</mat-label>
          <mat-select formControlName="resourceId">
            @for (u of users; track u.id) {
              <mat-option [value]="u.id">{{ u.name }} ({{ u.role === 'chef_projet' ? 'Chef Projet' : 'Consultant' }})</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select formControlName="status">
            <mat-option value="planifie">Planifié</mat-option>
            <mat-option value="en_cours">En cours</mat-option>
            <mat-option value="termine">Terminé</mat-option>
            <mat-option value="suspendu">Suspendu</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Date début</mat-label>
          <input matInput formControlName="startDate" type="date">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Date fin</mat-label>
          <input matInput formControlName="endDate" type="date">
        </mat-form-field>
        <div class="full-col">
          <mat-checkbox formControlName="hasImpediment">Empêchement</mat-checkbox>
        </div>
        @if (form.get('hasImpediment')?.value) {
          <mat-form-field appearance="outline" class="full-col">
            <mat-label>Description de l'empêchement</mat-label>
            <textarea matInput formControlName="impedimentDescription" rows="2"></textarea>
          </mat-form-field>
        }
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Enregistrer</button>
    </mat-dialog-actions>
  `,
  styles: [`.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 8px 0; } .full-col { grid-column: 1 / -1; }`]
})
export class ActivityFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(ActivityService);
  private userSvc = inject(UserService);
  private dialogRef = inject(MatDialogRef<ActivityFormComponent>);

  users: User[] = [];
  form: ReturnType<FormBuilder['group']>;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    this.form = this.fb.group({
      name: [data?.name ?? '', Validators.required],
      description: [data?.description ?? ''],
      resourceId: [data?.resourceId ?? null, Validators.required],
      status: [data?.status ?? 'planifie', Validators.required],
      startDate: [data?.startDate ?? '', Validators.required],
      endDate: [data?.endDate ?? '', Validators.required],
      hasImpediment: [data?.hasImpediment ?? false],
      impedimentDescription: [data?.impedimentDescription ?? ''],
    });
  }

  ngOnInit() {
    this.userSvc.getAll().subscribe(u => this.users = u);
  }

  save() {
    if (this.form.invalid) return;
    const payload = { ...this.form.value, phaseId: this.data.phaseId };
    const obs = this.data?.id
      ? this.svc.update(this.data.id, payload)
      : this.svc.create(payload as any);
    obs.subscribe(() => this.dialogRef.close(true));
  }
}
