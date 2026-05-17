import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService extends ApiService {
  getAll() { return this.get<User[]>('users'); }
  getOne(id: number) { return this.get<User>(`users/${id}`); }
  create(data: Partial<User>) { return this.post<User>('users', data); }
  update(id: number, data: Partial<User>) { return this.put<User>(`users/${id}`, data); }
  delete(id: number) { return this.httpDelete(`users/${id}`); }
}
