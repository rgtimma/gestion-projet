import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Travel } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class TravelService extends ApiService {
  getByActivity(activityId: number) { return this.get<Travel[]>('travels', { activityId }); }
  create(data: Partial<Travel>) { return this.post<Travel>('travels', data); }
  update(id: number, data: Partial<Travel>) { return this.put<Travel>(`travels/${id}`, data); }
  delete(id: number) { return this.httpDelete(`travels/${id}`); }
}
