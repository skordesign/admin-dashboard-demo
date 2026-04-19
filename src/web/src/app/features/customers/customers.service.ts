import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { PagedResult } from '../../core/models/paged-result.model';

export interface Customer {
  id: string; firstName: string; lastName: string; email: string; phone?: string;
  city?: string; country?: string; isActive: boolean; orderCount: number; createdAt: string;
}

export interface CustomerDetail extends Customer {
  address?: string;
  recentOrders: { id: string; orderNumber: string; status: string; total: number; orderDate: string }[];
}

@Injectable({ providedIn: 'root' })
export class CustomersService extends ApiService {
  getAll(query: Record<string, unknown> = {}) {
    return this.http.get<PagedResult<Customer>>(`${this.baseUrl}/customers`, { params: this.buildParams(query) });
  }
  getById(id: string) { return this.http.get<CustomerDetail>(`${this.baseUrl}/customers/${id}`); }
  create(data: Partial<Customer>) { return this.http.post<{ id: string }>(`${this.baseUrl}/customers`, data); }
  update(id: string, data: Partial<Customer>) { return this.http.put(`${this.baseUrl}/customers/${id}`, { ...data, id }); }
  delete(id: string) { return this.http.delete(`${this.baseUrl}/customers/${id}`); }
}
