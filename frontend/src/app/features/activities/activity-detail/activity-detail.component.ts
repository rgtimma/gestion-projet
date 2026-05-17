import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ActivityService } from '../../../core/services/activity.service';
import { WorkDayService } from '../../../core/services/work-day.service';
import { TravelService } from '../../../core/services/travel.service';
import { MissionReportService } from '../../../core/services/mission-report.service';
import { AuthService } from '../../../core/services/auth.service';
import { Activity, WorkDay, Travel, MissionReport } from '../../../core/models/project.model';

@Component({
  selector: 'app-activity-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatTabsModule, MatButtonModule, MatIconModule, MatTableModule, MatChipsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule],
  template: `
    <div class="page-header">
      <div>
        <h1>{{ activity?.name }}</h1>
        <p class="subtitle">
          {{ activity?.resource?.name }} |
          Phase: {{ activity?.phase?.name }} |
          {{ activity?.startDate | date:'dd/MM/yyyy' }} → {{ activity?.endDate | date:'dd/MM/yyyy' }}
        </p>
      </div>
      @if (activity?.hasImpediment) {
        <mat-chip color="warn">Empêchement: {{ activity?.impedimentDescription }}</mat-chip>
      }
    </div>

    <mat-tab-group>
      <!-- Jours de travail -->
      <mat-tab label="Jours de travail ({{ workDays.length }})">
        @if (isChef) {
          <form [formGroup]="workDayForm" (ngSubmit)="addWorkDay()" class="inline-form">
            <mat-form-field appearance="outline">
              <mat-label>Date</mat-label>
              <input matInput formControlName="workDate" type="date">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Jours facturables</mat-label>
              <input matInput formControlName="billableDays" type="number" step="0.5">
            </mat-form-field>
            <mat-checkbox formControlName="isBillable">Facturable</mat-checkbox>
            <mat-form-field appearance="outline">
              <mat-label>Notes</mat-label>
              <input matInput formControlName="notes">
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit">Ajouter</button>
          </form>
        }
        <table mat-table [dataSource]="workDays" class="full-table">
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let d">{{ d.workDate | date:'dd/MM/yyyy' }}</td>
          </ng-container>
          <ng-container matColumnDef="type">
            <th mat-header-cell *matHeaderCellDef>Type</th>
            <td mat-cell *matCellDef="let d">
              <mat-chip [class]="d.dayType">{{ d.dayType === 'weekend' ? 'Week-end' : 'Semaine' }}</mat-chip>
            </td>
          </ng-container>
          <ng-container matColumnDef="billable">
            <th mat-header-cell *matHeaderCellDef>Facturé</th>
            <td mat-cell *matCellDef="let d">
              <mat-chip [color]="d.isBillable ? 'primary' : 'warn'">{{ d.isBillable ? 'Oui' : (d.isTnf ? 'TNF' : 'Non') }}</mat-chip>
            </td>
          </ng-container>
          <ng-container matColumnDef="days">
            <th mat-header-cell *matHeaderCellDef>Jours</th>
            <td mat-cell *matCellDef="let d">{{ d.billableDays }}</td>
          </ng-container>
          <ng-container matColumnDef="recovery">
            <th mat-header-cell *matHeaderCellDef>Récup.</th>
            <td mat-cell *matCellDef="let d">{{ d.givesRecoveryDay ? 'Oui' : '-' }}</td>
          </ng-container>
          <ng-container matColumnDef="notes">
            <th mat-header-cell *matHeaderCellDef>Notes</th>
            <td mat-cell *matCellDef="let d">{{ d.notes }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let d">
              @if (isChef) {
                <button mat-icon-button color="warn" (click)="deleteWorkDay(d)"><mat-icon>delete</mat-icon></button>
              }
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="workDayCols"></tr>
          <tr mat-row *matRowDef="let row; columns: workDayCols;"></tr>
        </table>
      </mat-tab>

      <!-- Voyages -->
      <mat-tab label="Voyages ({{ travels.length }})">
        @if (isChef) {
          <form [formGroup]="travelForm" (ngSubmit)="addTravel()" class="inline-form travel-form">
            <mat-form-field appearance="outline">
              <mat-label>Date départ</mat-label>
              <input matInput formControlName="departureDate" type="date">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date retour</mat-label>
              <input matInput formControlName="returnDate" type="date">
            </mat-form-field>
            <mat-checkbox formControlName="isDepartureBilled">Départ facturé</mat-checkbox>
            <mat-form-field appearance="outline">
              <mat-label>Jours départ</mat-label>
              <input matInput formControlName="departureBillableDays" type="number" step="0.5">
            </mat-form-field>
            <mat-checkbox formControlName="isReturnBilled">Retour facturé</mat-checkbox>
            <mat-form-field appearance="outline">
              <mat-label>Jours retour</mat-label>
              <input matInput formControlName="returnBillableDays" type="number" step="0.5">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Coût billet (€)</mat-label>
              <input matInput formControlName="ticketCost" type="number">
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Hébergement (€)</mat-label>
              <input matInput formControlName="accommodationCost" type="number">
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-col">
              <mat-label>Notes</mat-label>
              <input matInput formControlName="notes">
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit">Ajouter</button>
          </form>
        }
        @for (t of travels; track t.id) {
          <mat-card class="travel-card">
            <mat-card-content>
              <div class="travel-row">
                <div>
                  <strong>Départ:</strong> {{ t.departureDate | date:'dd/MM/yyyy' }}
                  <mat-chip [color]="t.isDepartureBilled ? 'primary' : 'warn'" style="margin-left:8px">
                    {{ t.isDepartureBilled ? t.departureBillableDays + ' j facturé(s)' : (t.isDepartureTnf ? 'TNF' : 'Non facturé') }}
                  </mat-chip>
                </div>
                <div>
                  <strong>Retour:</strong> {{ t.returnDate | date:'dd/MM/yyyy' }}
                  @if (t.returnGivesRecoveryDay) { <mat-chip color="accent">Récupération</mat-chip> }
                  @if (t.isReturnBilled) { <mat-chip color="primary" style="margin-left:8px">{{ t.returnBillableDays }} j facturé(s)</mat-chip> }
                </div>
                <div>
                  Billet: {{ t.ticketCost | number:'1.0-0' }} € | Hébergement: {{ t.accommodationCost | number:'1.0-0' }} €
                </div>
                @if (isChef) {
                  <button mat-icon-button color="warn" (click)="deleteTravel(t)"><mat-icon>delete</mat-icon></button>
                }
              </div>
              @if (t.notes) { <p class="notes">{{ t.notes }}</p> }
            </mat-card-content>
          </mat-card>
        }
      </mat-tab>

      <!-- Rapports de mission -->
      <mat-tab label="Rapports/Commentaires ({{ reports.length }})">
        <form [formGroup]="reportForm" (ngSubmit)="addReport()" class="inline-form">
          <mat-form-field appearance="outline">
            <mat-label>Type</mat-label>
            <mat-select formControlName="reportType">
              <mat-option value="rapport">Rapport</mat-option>
              <mat-option value="commentaire">Commentaire</mat-option>
              <mat-option value="alerte">Alerte</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" class="content-field">
            <mat-label>Contenu</mat-label>
            <textarea matInput formControlName="content" rows="3"></textarea>
          </mat-form-field>
          <button mat-raised-button color="primary" type="submit">Publier</button>
        </form>
        @for (r of reports; track r.id) {
          <mat-card class="report-card" [class]="r.reportType">
            <mat-card-header>
              <mat-chip [class]="r.reportType">{{ reportLabel(r.reportType) }}</mat-chip>
              <span style="margin-left: 12px">{{ r.author?.name }}</span>
              <span style="margin-left: auto; color: #888; font-size: 12px">{{ r.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
            </mat-card-header>
            <mat-card-content>
              <p>{{ r.content }}</p>
            </mat-card-content>
          </mat-card>
        }
      </mat-tab>
    </mat-tab-group>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
    .subtitle { color: #666; margin: 4px 0 0 0; }
    .inline-form { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; padding: 16px 0; border-bottom: 1px solid #eee; margin-bottom: 16px; }
    .travel-form { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .full-table { width: 100%; }
    .travel-card { margin-bottom: 8px; }
    .travel-row { display: flex; gap: 24px; flex-wrap: wrap; align-items: center; }
    .report-card { margin-bottom: 8px; }
    .report-card.alerte { border-left: 4px solid #f44336; }
    .report-card.commentaire { border-left: 4px solid #2196f3; }
    .rapport { border-left: 4px solid #4caf50; }
    .content-field { flex: 1; min-width: 300px; }
    .notes { color: #666; font-style: italic; }
    .weekend { background: #fff3e0; color: #e65100; }
    .weekday { background: #e8f5e9; color: #1b5e20; }
  `]
})
export class ActivityDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(ActivityService);
  private wdSvc = inject(WorkDayService);
  private travelSvc = inject(TravelService);
  private reportSvc = inject(MissionReportService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private snack = inject(MatSnackBar);

  activity: Activity | null = null;
  workDays: WorkDay[] = [];
  travels: Travel[] = [];
  reports: MissionReport[] = [];
  activityId = 0;

  workDayCols = ['date', 'type', 'billable', 'days', 'recovery', 'notes', 'actions'];

  get isChef() { return this.auth.isChefProjet; }

  workDayForm = this.fb.group({
    workDate: ['', Validators.required],
    billableDays: [1, Validators.required],
    isBillable: [true],
    notes: [''],
  });

  travelForm = this.fb.group({
    departureDate: ['', Validators.required],
    returnDate: ['', Validators.required],
    isDepartureBilled: [false],
    departureBillableDays: [0],
    isReturnBilled: [false],
    returnBillableDays: [0],
    ticketCost: [0],
    accommodationCost: [0],
    notes: [''],
  });

  reportForm = this.fb.group({
    reportType: ['rapport', Validators.required],
    content: ['', Validators.required],
  });

  ngOnInit() {
    this.activityId = +this.route.snapshot.paramMap.get('id')!;
    this.loadAll();
  }

  loadAll() {
    this.svc.getOne(this.activityId).subscribe(a => this.activity = a);
    this.wdSvc.getByActivity(this.activityId).subscribe(d => this.workDays = d);
    this.travelSvc.getByActivity(this.activityId).subscribe(t => this.travels = t);
    this.reportSvc.getByActivity(this.activityId).subscribe(r => this.reports = r);
  }

  addWorkDay() {
    if (this.workDayForm.invalid) return;
    const payload = { ...this.workDayForm.value, activityId: this.activityId };
    this.wdSvc.create(payload as any).subscribe(() => {
      this.workDayForm.reset({ billableDays: 1, isBillable: true });
      this.wdSvc.getByActivity(this.activityId).subscribe(d => this.workDays = d);
    });
  }

  deleteWorkDay(wd: WorkDay) {
    this.wdSvc.delete(wd.id).subscribe(() => {
      this.workDays = this.workDays.filter(d => d.id !== wd.id);
    });
  }

  addTravel() {
    if (this.travelForm.invalid) return;
    const payload = { ...this.travelForm.value, activityId: this.activityId };
    this.travelSvc.create(payload as any).subscribe(() => {
      this.travelForm.reset({ isDepartureBilled: false, isReturnBilled: false, ticketCost: 0, accommodationCost: 0 });
      this.travelSvc.getByActivity(this.activityId).subscribe(t => this.travels = t);
    });
  }

  deleteTravel(t: Travel) {
    this.travelSvc.delete(t.id).subscribe(() => {
      this.travels = this.travels.filter(x => x.id !== t.id);
    });
  }

  addReport() {
    if (this.reportForm.invalid) return;
    const payload = { ...this.reportForm.value, activityId: this.activityId };
    this.reportSvc.create(payload as any).subscribe(() => {
      this.reportForm.reset({ reportType: 'rapport' });
      this.reportSvc.getByActivity(this.activityId).subscribe(r => this.reports = r);
    });
  }

  reportLabel(t: string) {
    return { rapport: 'Rapport', commentaire: 'Commentaire', alerte: 'Alerte' }[t] ?? t;
  }
}
