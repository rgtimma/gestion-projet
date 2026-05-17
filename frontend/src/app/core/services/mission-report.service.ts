import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { MissionReport } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class MissionReportService extends ApiService {
  getByActivity(activityId: number) { return this.get<MissionReport[]>('mission-reports', { activityId }); }
  create(data: Partial<MissionReport>) { return this.post<MissionReport>('mission-reports', data); }
  delete(id: number) { return this.httpDelete(`mission-reports/${id}`); }
}
