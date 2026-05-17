import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { Inject } from '@angular/core';

@Component({
  selector: 'app-resource-list',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatButtonModule, MatIconModule],
  template: `
    <div class="page-header">
      <h1>Ressources</h1>
      <button mat-raised-button color="primary" (click)="openForm()">
        <mat-icon>person_add</mat-icon> Nouvelle Ressource
      </button>
    </div>
    <mat-card>
      <table mat-table [dataSource]="users" class="full-table">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Nom</th>
          <td mat-cell *matCellDef="let u">{{ u.name }}</td>
        </ng-container>
        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef>Email</th>
          <td mat-cell *matCellDef="let u">{{ u.email }}</td>
        </ng-container>
        <ng-container matColumnDef="role">
          <th mat-header-cell *matHeaderCellDef>Rôle</th>
          <td mat-cell *matCellDef="let u">{{ u.role === 'chef_projet' ? 'Chef de Projet' : 'Consultant' }}</td>
        </ng-container>
        <ng-container matColumnDef="rate">
          <th mat-header-cell *matHeaderCellDef>Taux journalier</th>
          <td mat-cell *matCellDef="let u">{{ u.dailyRate | number:'1.0-0' }} €/j</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let u">
            <button mat-icon-button (click)="openForm(u)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button color="warn" (click)="delete(u)"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </mat-card>
  `,
  styles: [`.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; } .full-table { width: 100%; }`]
})
export class ResourceListComponent implements OnInit {
  private svc = inject(UserService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  users: User[] = [];
  cols = ['name', 'email', 'role', 'rate', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.svc.getAll().subscribe(u => this.users = u); }

  openForm(user?: User) {
    const ref = this.dialog.open(ResourceFormDialogComponent, { width: '500px', data: user });
    ref.afterClosed().subscribe(r => { if (r) this.load(); });
  }

  delete(u: User) {
    if (!confirm(`Désactiver ${u.name} ?`)) return;
    this.svc.delete(u.id).subscribe(() => {
      this.snack.open('Ressource désactivée', 'OK', { duration: 3000 });
      this.load();
    });
  }
}

@Component({
  selector: 'app-resource-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Modifier' : 'Nouvelle' }} Ressource</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-grid">
        <mat-form-field appearance="outline" class="full-col">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="name">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" type="email">
        </mat-form-field>
        @if (!data) {
          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input matInput formControlName="password" type="password">
          </mat-form-field>
        }
        <mat-form-field appearance="outline">
          <mat-label>Rôle</mat-label>
          <mat-select formControlName="role">
            <mat-option value="chef_projet">Chef de Projet</mat-option>
            <mat-option value="consultant">Consultant</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Taux journalier (€)</mat-label>
          <input matInput formControlName="dailyRate" type="number">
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
export class ResourceFormDialogComponent {
  private fb = inject(FormBuilder);
  private svc = inject(UserService);
  private dialogRef = inject(MatDialogRef<ResourceFormDialogComponent>);

  form: ReturnType<FormBuilder['group']>;

  constructor(@Inject(MAT_DIALOG_DATA) public data: User | null) {
    this.form = this.fb.group({
      name: [data?.name ?? '', Validators.required],
      email: [data?.email ?? '', [Validators.required, Validators.email]],
      password: [''],
      role: [data?.role ?? 'consultant', Validators.required],
      dailyRate: [data?.dailyRate ?? 0, Validators.required],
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
