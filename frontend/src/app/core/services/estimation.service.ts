import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Estimation } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class EstimationService extends ApiService {
  getByProject(projectId: number) { return this.get<Estimation[]>('estimations', { projectId }); }
  create(data: Partial<Estimation>) { return this.post<Estimation>('estimations', data); }
  update(id: number, data: Partial<Estimation>) { return this.put<Estimation>(`estimations/${id}`, data); }
  delete(id: number) { return this.httpDelete(`estimations/${id}`); }
}
