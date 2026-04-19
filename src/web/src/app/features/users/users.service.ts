import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface User {
  id: string; email: string; firstName: string; lastName: string;
  fullName: string; isActive: boolean; roles: string[]; createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService extends ApiService {
  getAll() { return this.http.get<User[]>(`${this.baseUrl}/users`); }
  getById(id: string) { return this.http.get<User>(`${this.baseUrl}/users/${id}`); }
  create(data: Partial<User> & { password: string }) { return this.http.post<{ id: string }>(`${this.baseUrl}/users`, data); }
  update(id: string, data: Partial<User>) { return this.http.put(`${this.baseUrl}/users/${id}`, { ...data, id }); }
  delete(id: string) { return this.http.delete(`${this.baseUrl}/users/${id}`); }
}
