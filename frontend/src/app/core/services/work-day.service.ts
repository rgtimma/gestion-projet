import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { WorkDay } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class WorkDayService extends ApiService {
  getByActivity(activityId: number) { return this.get<WorkDay[]>('work-days', { activityId }); }
  create(data: Partial<WorkDay>) { return this.post<WorkDay>('work-days', data); }
  update(id: number, data: Partial<WorkDay>) { return this.put<WorkDay>(`work-days/${id}`, data); }
  delete(id: number) { return this.httpDelete(`work-days/${id}`); }
}
