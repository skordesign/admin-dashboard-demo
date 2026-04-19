import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { PagedResult } from '../../core/models/paged-result.model';

export interface Product {
  id: string; name: string; sku: string; description?: string;
  price: number; stock: number; imageUrl?: string; status: string;
  categoryId: string; categoryName: string; createdAt: string;
}

export interface ProductQuery {
  page?: number; pageSize?: number; search?: string;
  sortField?: string; sortOrder?: string; categoryId?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductsService extends ApiService {
  getAll(query: ProductQuery = {}) {
    return this.http.get<PagedResult<Product>>(`${this.baseUrl}/products`, { params: this.buildParams(query as Record<string, unknown>) });
  }
  getById(id: string) { return this.http.get<Product>(`${this.baseUrl}/products/${id}`); }
  create(data: Omit<Product, 'id' | 'status' | 'categoryName' | 'createdAt'>) {
    return this.http.post<{ id: string }>(`${this.baseUrl}/products`, data);
  }
  update(id: string, data: Omit<Product, 'status' | 'categoryName' | 'createdAt'>) {
    return this.http.put(`${this.baseUrl}/products/${id}`, data);
  }
  delete(id: string) { return this.http.delete(`${this.baseUrl}/products/${id}`); }
  bulkDelete(ids: string[]) { return this.http.delete(`${this.baseUrl}/products/bulk`, { body: ids }); }
}
