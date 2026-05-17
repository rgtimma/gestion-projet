import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Phase } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class PhaseService extends ApiService {
  getByProject(projectId: number) { return this.get<Phase[]>('phases', { projectId }); }
  getOne(id: number) { return this.get<Phase>(`phases/${id}`); }
  create(data: Partial<Phase>) { return this.post<Phase>('phases', data); }
  update(id: number, data: Partial<Phase>) { return this.put<Phase>(`phases/${id}`, data); }
  delete(id: number) { return this.httpDelete(`phases/${id}`); }
}
