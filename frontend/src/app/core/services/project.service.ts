import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Project } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService extends ApiService {
  getAll() { return this.get<Project[]>('projects'); }
  getOne(id: number) { return this.get<Project>(`projects/${id}`); }
  create(data: Partial<Project>) { return this.post<Project>('projects', data); }
  update(id: number, data: Partial<Project>) { return this.put<Project>(`projects/${id}`, data); }
  delete(id: number) { return this.httpDelete(`projects/${id}`); }
}
