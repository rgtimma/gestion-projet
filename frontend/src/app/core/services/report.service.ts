import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ReportService extends ApiService {
  getMissionsAndTravels(projectId: number) { return this.get<any[]>(`reports/projects/${projectId}/missions-travels`); }
  getProductionByPhase(projectId: number) { return this.get<any[]>(`reports/projects/${projectId}/production-by-phase`); }
  getProductionByResource(projectId: number) { return this.get<any[]>(`reports/projects/${projectId}/production-by-resource`); }
  getProductionByMonth(projectId: number) { return this.get<any[]>(`reports/projects/${projectId}/production-by-month`); }
  getTnfReport(projectId: number) { return this.get<any>(`reports/projects/${projectId}/tnf`); }
  getProfitability(projectId: number) { return this.get<any>(`reports/projects/${projectId}/profitability`); }
  getResources() { return this.get<any[]>('reports/resources'); }
}
