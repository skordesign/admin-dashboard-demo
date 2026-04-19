import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface Category {
  id: string; name: string; description?: string; iconClass?: string;
  parentId?: string; productCount: number; children: Category[];
}

@Injectable({ providedIn: 'root' })
export class CategoriesService extends ApiService {
  getAll() { return this.http.get<Category[]>(`${this.baseUrl}/categories`); }
  getById(id: string) { return this.http.get<Category>(`${this.baseUrl}/categories/${id}`); }
  create(data: Omit<Category, 'id' | 'productCount' | 'children'>) {
    return this.http.post<{ id: string }>(`${this.baseUrl}/categories`, data);
  }
  update(id: string, data: Omit<Category, 'productCount' | 'children'>) {
    return this.http.put(`${this.baseUrl}/categories/${id}`, data);
  }
  delete(id: string) { return this.http.delete(`${this.baseUrl}/categories/${id}`); }
}
