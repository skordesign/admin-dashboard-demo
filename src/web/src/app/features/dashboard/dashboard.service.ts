import { Injectable } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

@Injectable({ providedIn: 'root' })
export class DashboardService extends ApiService {
  getStats() {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }
}

export interface DashboardStats {
  totalProducts: number; totalOrders: number; totalCustomers: number; revenueThisMonth: number;
  ordersToday: number; lowStockProducts: number;
  monthlySales: { month: string; revenue: number; orderCount: number }[];
  topProducts: { name: string; soldCount: number; revenue: number }[];
  orderStatusCounts: { status: string; count: number }[];
  recentOrders: { id: string; orderNumber: string; customerName: string; status: string; total: number; orderDate: string }[];
}
