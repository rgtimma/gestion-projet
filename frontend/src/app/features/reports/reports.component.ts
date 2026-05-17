import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { ReportService } from '../../core/services/report.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatTabsModule, MatCardModule, MatTableModule, MatIconModule],
  template: `
    <h1>Rapports du Projet</h1>
    <mat-tab-group>

      <mat-tab label="Missions & Voyages">
        @for (a of missions; track a.id) {
          <mat-card class="report-section">
            <mat-card-header>
              <mat-card-title>{{ a.name }}</mat-card-title>
              <mat-card-subtitle>{{ a.resource?.name }} | Phase: {{ a.phase?.name }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <p><strong>Période:</strong> {{ a.startDate | date:'dd/MM/yyyy' }} → {{ a.endDate | date:'dd/MM/yyyy' }}</p>
              @if (a.travels?.length) {
                <p><strong>Voyages:</strong> {{ a.travels.length }}</p>
                @for (t of a.travels; track t.id) {
                  <div class="travel-summary">
                    Départ: {{ t.departureDate | date:'dd/MM/yyyy' }} | Retour: {{ t.returnDate | date:'dd/MM/yyyy' }} |
                    Billet: {{ t.ticketCost | number:'1.0-0' }}€ | Hébergement: {{ t.accommodationCost | number:'1.0-0' }}€
                  </div>
                }
              }
            </mat-card-content>
          </mat-card>
        }
      </mat-tab>

      <mat-tab label="Production par Phase">
        <table mat-table [dataSource]="productionByPhase" class="full-table">
          <ng-container matColumnDef="phase"><th mat-header-cell *matHeaderCellDef>Phase</th><td mat-cell *matCellDef="let r">{{ r.phase.name }}</td></ng-container>
          <ng-container matColumnDef="billable"><th mat-header-cell *matHeaderCellDef>Jours Facturés</th><td mat-cell *matCellDef="let r">{{ r.billableDays | number:'1.1-1' }}</td></ng-container>
          <ng-container matColumnDef="tnf"><th mat-header-cell *matHeaderCellDef>TNF</th><td mat-cell *matCellDef="let r">{{ r.tnfDays | number:'1.1-1' }}</td></ng-container>
          <ng-container matColumnDef="revenue"><th mat-header-cell *matHeaderCellDef>Chiffre d'affaires</th><td mat-cell *matCellDef="let r">{{ r.revenue | number:'1.0-0' }} €</td></ng-container>
          <ng-container matColumnDef="costs"><th mat-header-cell *matHeaderCellDef>Frais Voyage</th><td mat-cell *matCellDef="let r">{{ r.travelCosts | number:'1.0-0' }} €</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="phaseColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: phaseColumns;"></tr>
        </table>
      </mat-tab>

      <mat-tab label="Production par Ressource">
        <table mat-table [dataSource]="productionByResource" class="full-table">
          <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Ressource</th><td mat-cell *matCellDef="let r">{{ r.resource.name }}</td></ng-container>
          <ng-container matColumnDef="role"><th mat-header-cell *matHeaderCellDef>Rôle</th><td mat-cell *matCellDef="let r">{{ r.resource.role === 'chef_projet' ? 'Chef Projet' : 'Consultant' }}</td></ng-container>
          <ng-container matColumnDef="rate"><th mat-header-cell *matHeaderCellDef>Taux/j</th><td mat-cell *matCellDef="let r">{{ r.resource.dailyRate | number:'1.0-0' }} €</td></ng-container>
          <ng-container matColumnDef="billable"><th mat-header-cell *matHeaderCellDef>Jours Facturés</th><td mat-cell *matCellDef="let r">{{ r.billableDays | number:'1.1-1' }}</td></ng-container>
          <ng-container matColumnDef="tnf"><th mat-header-cell *matHeaderCellDef>TNF</th><td mat-cell *matCellDef="let r">{{ r.tnfDays | number:'1.1-1' }}</td></ng-container>
          <ng-container matColumnDef="revenue"><th mat-header-cell *matHeaderCellDef>CA</th><td mat-cell *matCellDef="let r">{{ r.revenue | number:'1.0-0' }} €</td></ng-container>
          <ng-container matColumnDef="recovery"><th mat-header-cell *matHeaderCellDef>Récup.</th><td mat-cell *matCellDef="let r">{{ r.recoveryDays }}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="resourceColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: resourceColumns;"></tr>
        </table>
      </mat-tab>

      <mat-tab label="Production par Mois">
        <table mat-table [dataSource]="productionByMonth" class="full-table">
          <ng-container matColumnDef="month"><th mat-header-cell *matHeaderCellDef>Mois</th><td mat-cell *matCellDef="let r">{{ r.month }}</td></ng-container>
          <ng-container matColumnDef="billable"><th mat-header-cell *matHeaderCellDef>Jours Facturés</th><td mat-cell *matCellDef="let r">{{ r.billableDays | number:'1.1-1' }}</td></ng-container>
          <ng-container matColumnDef="tnf"><th mat-header-cell *matHeaderCellDef>TNF</th><td mat-cell *matCellDef="let r">{{ r.tnfDays | number:'1.1-1' }}</td></ng-container>
          <ng-container matColumnDef="revenue"><th mat-header-cell *matHeaderCellDef>CA</th><td mat-cell *matCellDef="let r">{{ r.revenue | number:'1.0-0' }} €</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="monthColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: monthColumns;"></tr>
        </table>
      </mat-tab>

      <mat-tab label="TNF">
        <div class="two-col">
          <div>
            <h3>TNF par Phase</h3>
            @for (p of tnf?.byPhase; track p.phase) {
              <div class="tnf-row"><span>{{ p.phase }}</span><span>{{ p.tnfDays | number:'1.1-1' }} j</span></div>
            }
          </div>
          <div>
            <h3>TNF par Ressource</h3>
            @for (r of tnf?.byResource; track r.resource) {
              <div class="tnf-row"><span>{{ r.resource }}</span><span>{{ r.tnfDays | number:'1.1-1' }} j</span></div>
            }
          </div>
        </div>
      </mat-tab>

      <mat-tab label="Rentabilité">
        @if (profitability) {
          <div class="profitability-grid">
            <mat-card class="kpi-card">
              <mat-card-content>
                <div class="kpi-label">Montant contractuel</div>
                <div class="kpi-value">{{ profitability.contractAmount | number:'1.0-0' }} €</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card">
              <mat-card-content>
                <div class="kpi-label">Jours facturés (réel)</div>
                <div class="kpi-value">{{ profitability.totalBillableDays | number:'1.1-1' }} j</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card">
              <mat-card-content>
                <div class="kpi-label">Jours estimés</div>
                <div class="kpi-value">{{ profitability.estimatedDays | number:'1.1-1' }} j</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card" [class.negative]="profitability.realVsEstimated > 0">
              <mat-card-content>
                <div class="kpi-label">Réel vs Estimé</div>
                <div class="kpi-value">{{ profitability.realVsEstimated > 0 ? '+' : '' }}{{ profitability.realVsEstimated | number:'1.1-1' }} j</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card">
              <mat-card-content>
                <div class="kpi-label">CA facturé</div>
                <div class="kpi-value">{{ profitability.totalRevenue | number:'1.0-0' }} €</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card negative-bg">
              <mat-card-content>
                <div class="kpi-label">Frais de voyage</div>
                <div class="kpi-value">{{ profitability.totalTravelCosts | number:'1.0-0' }} €</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card primary-bg">
              <mat-card-content>
                <div class="kpi-label">CA Net</div>
                <div class="kpi-value">{{ profitability.netRevenue | number:'1.0-0' }} €</div>
              </mat-card-content>
            </mat-card>
            <mat-card class="kpi-card">
              <mat-card-content>
                <div class="kpi-label">TNF</div>
                <div class="kpi-value">{{ profitability.totalTnfDays | number:'1.1-1' }} j</div>
              </mat-card-content>
            </mat-card>
            @if (profitability.profitMargin !== null) {
              <mat-card class="kpi-card" [class.positive-bg]="profitability.profitMargin > 0">
                <mat-card-content>
                  <div class="kpi-label">Marge brute</div>
                  <div class="kpi-value">{{ profitability.profitMargin | number:'1.1-1' }} %</div>
                </mat-card-content>
              </mat-card>
            }
          </div>
        }
      </mat-tab>

    </mat-tab-group>
  `,
  styles: [`
    h1 { margin-bottom: 24px; }
    .report-section { margin-bottom: 12px; }
    .full-table { width: 100%; margin-top: 16px; }
    .travel-summary { font-size: 13px; color: #666; padding: 4px 0; border-left: 3px solid #2196f3; padding-left: 8px; margin: 4px 0; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 16px 0; }
    .tnf-row { display: flex; justify-content: space-between; padding: 8px; border-bottom: 1px solid #eee; }
    .profitability-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; padding: 16px 0; }
    .kpi-card { text-align: center; }
    .kpi-label { color: #666; font-size: 13px; margin-bottom: 8px; }
    .kpi-value { font-size: 28px; font-weight: bold; color: #1a237e; }
    .negative .kpi-value { color: #f44336; }
    .negative-bg { background: #fbe9e7; }
    .primary-bg { background: #e8f5e9; }
    .positive-bg { background: #e8f5e9; }
  `]
})
export class ReportsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(ReportService);

  missions: any[] = [];
  productionByPhase: any[] = [];
  productionByResource: any[] = [];
  productionByMonth: any[] = [];
  tnf: any = null;
  profitability: any = null;

  phaseColumns = ['phase', 'billable', 'tnf', 'revenue', 'costs'];
  resourceColumns = ['name', 'role', 'rate', 'billable', 'tnf', 'revenue', 'recovery'];
  monthColumns = ['month', 'billable', 'tnf', 'revenue'];

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.svc.getMissionsAndTravels(id).subscribe(d => this.missions = d);
    this.svc.getProductionByPhase(id).subscribe(d => this.productionByPhase = d);
    this.svc.getProductionByResource(id).subscribe(d => this.productionByResource = d);
    this.svc.getProductionByMonth(id).subscribe(d => this.productionByMonth = d);
    this.svc.getTnfReport(id).subscribe(d => this.tnf = d);
    this.svc.getProfitability(id).subscribe(d => this.profitability = d);
  }
}
