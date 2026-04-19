import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { PagedResult } from '../../core/models/paged-result.model';

export interface Order {
  id: string; orderNumber: string; customerName: string; customerEmail: string;
  status: string; total: number; orderDate: string; itemCount: number;
}

export interface OrderDetail extends Order {
  customerId: string; notes?: string;
  items: { productId: string; productName: string; sku: string; quantity: number; unitPrice: number; subtotal: number }[];
}

@Injectable({ providedIn: 'root' })
export class OrdersService extends ApiService {
  getAll(query: Record<string, unknown> = {}) {
    return this.http.get<PagedResult<Order>>(`${this.baseUrl}/orders`, { params: this.buildParams(query) });
  }
  getById(id: string) { return this.http.get<OrderDetail>(`${this.baseUrl}/orders/${id}`); }
  updateStatus(id: string, status: string) {
    return this.http.patch(`${this.baseUrl}/orders/${id}/status`, { status });
  }
}
