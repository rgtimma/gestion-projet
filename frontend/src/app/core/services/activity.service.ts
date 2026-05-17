import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Activity } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ActivityService extends ApiService {
  getAll(phaseId?: number, resourceId?: number) {
    return this.get<Activity[]>('activities', { phaseId, resourceId });
  }
  getOne(id: number) { return this.get<Activity>(`activities/${id}`); }
  create(data: Partial<Activity>) { return this.post<Activity>('activities', data); }
  update(id: number, data: Partial<Activity>) { return this.put<Activity>(`activities/${id}`, data); }
  delete(id: number) { return this.httpDelete(`activities/${id}`); }
}
