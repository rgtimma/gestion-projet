import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { PhaseService } from '../../../core/services/phase.service';
import { Phase } from '../../../core/models/project.model';

@Component({
  selector: 'app-phase-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data?.id ? 'Modifier' : 'Nouvelle' }} Phase</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nom de la phase</mat-label>
          <input matInput formControlName="name">
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="2"></textarea>
        </mat-form-field>
        <div class="date-row">
          <mat-form-field appearance="outline">
            <mat-label>Date début</mat-label>
            <input matInput formControlName="startDate" type="date">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Date fin</mat-label>
            <input matInput formControlName="endDate" type="date">
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Ordre</mat-label>
          <input matInput formControlName="orderIndex" type="number">
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Enregistrer</button>
    </mat-dialog-actions>
  `,
  styles: [`.full-width { width: 100%; margin-bottom: 12px; } .date-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }`]
})
export class PhaseFormComponent {
  private fb = inject(FormBuilder);
  private svc = inject(PhaseService);
  private dialogRef = inject(MatDialogRef<PhaseFormComponent>);

  form: ReturnType<FormBuilder['group']>;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    this.form = this.fb.group({
      name: [data?.name ?? '', Validators.required],
      description: [data?.description ?? ''],
      startDate: [data?.startDate ?? '', Validators.required],
      endDate: [data?.endDate ?? '', Validators.required],
      orderIndex: [data?.orderIndex ?? 0],
    });
  }

  save() {
    if (this.form.invalid) return;
    const payload = { ...this.form.value, projectId: this.data.projectId };
    const obs = this.data?.id
      ? this.svc.update(this.data.id, payload)
      : this.svc.create(payload as any);
    obs.subscribe(() => this.dialogRef.close(true));
  }
}
