import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Modifier' : 'Nouveau' }} Projet</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">
        <mat-form-field appearance="outline">
          <mat-label>Nom du projet</mat-label>
          <input matInput formControlName="name">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Client</mat-label>
          <input matInput formControlName="client">
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-col">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Montant contractuel (€)</mat-label>
          <input matInput formControlName="contractAmount" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Chef de projet</mat-label>
          <input matInput formControlName="projectManager">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Date début</mat-label>
          <input matInput formControlName="startDate" type="date">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Date fin</mat-label>
          <input matInput formControlName="endDate" type="date">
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
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Enregistrer</button>
    </mat-dialog-actions>
  `,
  styles: [`.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 8px 0; } .full-col { grid-column: 1 / -1; }`]
})
export class ProjectFormComponent {
  private fb = inject(FormBuilder);
  private svc = inject(ProjectService);
  private dialogRef = inject(MatDialogRef<ProjectFormComponent>);

  form: ReturnType<FormBuilder['group']>;

  constructor(@Inject(MAT_DIALOG_DATA) public data: Project | null) {
    this.form = this.fb.group({
      name: [data?.name ?? '', Validators.required],
      client: [data?.client ?? '', Validators.required],
      description: [data?.description ?? ''],
      contractAmount: [data?.contractAmount ?? 0, Validators.required],
      projectManager: [data?.projectManager ?? ''],
      startDate: [data?.startDate ?? '', Validators.required],
      endDate: [data?.endDate ?? '', Validators.required],
      status: [data?.status ?? 'planifie', Validators.required],
    });
  }

  save() {
    if (this.form.invalid) return;
    const obs = this.data
      ? this.svc.update(this.data.id, this.form.value as any)
      : this.svc.create(this.form.value as any);
    obs.subscribe(() => this.dialogRef.close(true));
  }
}
