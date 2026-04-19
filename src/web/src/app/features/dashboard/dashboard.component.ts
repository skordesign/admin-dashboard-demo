import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { DashboardService, DashboardStats } from './dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule, ChartModule, TableModule, TagModule, SkeletonModule],
  template: `
    <div class="page-header">
      <h2 class="page-title">Dashboard</h2>
      <span class="page-subtitle">Welcome back, here's what's happening today.</span>
    </div>

    <!-- KPI Cards -->
    <div class="kpi-grid" *ngIf="stats(); else loading">
      <div class="kpi-card" *ngFor="let kpi of kpiCards()">
        <div class="kpi-icon" [style.background]="kpi.bg"><i [class]="kpi.icon" [style.color]="kpi.color"></i></div>
        <div class="kpi-content">
          <span class="kpi-label">{{ kpi.label }}</span>
          <span class="kpi-value">{{ kpi.value }}</span>
          <span class="kpi-sub" *ngIf="kpi.sub">{{ kpi.sub }}</span>
        </div>
      </div>
    </div>

    <div class="charts-grid" *ngIf="stats()">
      <!-- Sales Trend -->
      <p-card header="Sales Trend (12 months)" styleClass="chart-card">
        <p-chart type="line" [data]="salesChartData()" [options]="lineChartOptions" height="280px" />
      </p-card>

      <!-- Order Status Donut -->
      <p-card header="Order Status" styleClass="chart-card">
        <p-chart type="doughnut" [data]="statusChartData()" [options]="donutOptions" height="280px" />
      </p-card>

      <!-- Top Products -->
      <p-card header="Top Products by Sales" styleClass="chart-card">
        <p-chart type="bar" [data]="topProductsChartData()" [options]="barChartOptions" height="280px" />
      </p-card>

      <!-- Recent Orders -->
      <p-card header="Recent Orders" styleClass="chart-card">
        <p-table [value]="stats()!.recentOrders" [rows]="8" styleClass="p-datatable-sm">
          <ng-template pTemplate="header">
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-o>
            <tr>
              <td><code>{{ o.orderNumber }}</code></td>
              <td>{{ o.customerName }}</td>
              <td><p-tag [value]="o.status" [severity]="getStatusSeverity(o.status)" /></td>
              <td>{{ o.total | currency }}</td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>

    <ng-template #loading>
      <div class="kpi-grid">
        <p-skeleton *ngFor="let i of [1,2,3,4,5,6]" height="100px" borderRadius="12px" />
      </div>
    </ng-template>
  `,
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private svc = inject(DashboardService);
  stats = signal<DashboardStats | null>(null);

  lineChartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, elements: { line: { tension: 0.4 } } };
  donutOptions = { responsive: true, maintainAspectRatio: false };
  barChartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, indexAxis: 'y' };

  ngOnInit() {
    this.svc.getStats().subscribe(data => this.stats.set(data));
  }

  kpiCards() {
    const s = this.stats()!;
    return [
      { label: 'Total Products', value: s.totalProducts.toLocaleString(), icon: 'pi pi-box', color: '#3b82f6', bg: '#eff6ff', sub: `${s.lowStockProducts} low stock` },
      { label: 'Total Orders', value: s.totalOrders.toLocaleString(), icon: 'pi pi-shopping-cart', color: '#8b5cf6', bg: '#f5f3ff', sub: `${s.ordersToday} today` },
      { label: 'Total Customers', value: s.totalCustomers.toLocaleString(), icon: 'pi pi-users', color: '#10b981', bg: '#ecfdf5' },
      { label: 'Revenue This Month', value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(s.revenueThisMonth), icon: 'pi pi-dollar', color: '#f59e0b', bg: '#fffbeb' },
    ];
  }

  salesChartData() {
    const s = this.stats()!;
    return {
      labels: s.monthlySales.map(m => m.month),
      datasets: [{
        label: 'Revenue', data: s.monthlySales.map(m => m.revenue),
        borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', fill: true
      }]
    };
  }

  statusChartData() {
    const s = this.stats()!;
    const colors = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'];
    return {
      labels: s.orderStatusCounts.map(x => x.status),
      datasets: [{ data: s.orderStatusCounts.map(x => x.count), backgroundColor: colors }]
    };
  }

  topProductsChartData() {
    const s = this.stats()!;
    return {
      labels: s.topProducts.map(p => p.name),
      datasets: [{ label: 'Units Sold', data: s.topProducts.map(p => p.soldCount), backgroundColor: '#3b82f6' }]
    };
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary'> = {
      Delivered: 'success', Processing: 'info', Pending: 'warn',
      Cancelled: 'danger', Shipped: 'secondary'
    };
    return map[status] ?? 'secondary';
  }
}
