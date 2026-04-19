import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';
import { Order, OrderDetail, OrdersService } from './orders.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, TagModule, SelectModule, DatePickerModule, ToolbarModule, ToastModule, DividerModule],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="page-header"><h2 class="page-title">Orders</h2></div>

    <p-toolbar styleClass="mb-3">
      <ng-template pTemplate="start">
        <p-select [(ngModel)]="filterStatus" [options]="statusOptions" placeholder="All Statuses"
          (onChange)="onFilter()" styleClass="mr-2" [showClear]="true" />
        <p-datepicker [(ngModel)]="dateRange" selectionMode="range" [readonlyInput]="true"
          placeholder="Date range" (onSelect)="onFilter()" styleClass="mr-2" />
      </ng-template>
      <ng-template pTemplate="end">
        <input class="p-inputtext p-inputtext-sm" placeholder="Search order / customer..." [(ngModel)]="searchText" (input)="onFilter()" />
      </ng-template>
    </p-toolbar>

    <p-table [value]="orders()" [lazy]="true" (onLazyLoad)="loadData($event)"
      [totalRecords]="totalRecords()" [rows]="10" [paginator]="true" [loading]="loading()"
      [rowHover]="true" styleClass="p-datatable-gridlines p-datatable-striped">
      <ng-template pTemplate="header">
        <tr>
          <th pSortableColumn="orderNumber">Order # <p-sortIcon field="orderNumber" /></th>
          <th>Customer</th>
          <th>Status</th>
          <th pSortableColumn="total">Total <p-sortIcon field="total" /></th>
          <th pSortableColumn="orderDate">Date <p-sortIcon field="orderDate" /></th>
          <th>Items</th>
          <th style="width:100px">Actions</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-o>
        <tr>
          <td><code>{{ o.orderNumber }}</code></td>
          <td>{{ o.customerName }}</td>
          <td><p-tag [value]="o.status" [severity]="getStatusSeverity(o.status)" /></td>
          <td>{{ o.total | currency }}</td>
          <td>{{ o.orderDate | date:'mediumDate' }}</td>
          <td>{{ o.itemCount }}</td>
          <td>
            <button pButton icon="pi pi-eye" class="p-button-text p-button-sm mr-1" (click)="viewOrder(o)"></button>
            <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm" *ngIf="canEdit" (click)="editStatus(o)"></button>
          </td>
        </tr>
      </ng-template>
    </p-table>

    <!-- Order Detail Dialog -->
    <p-dialog [(visible)]="detailVisible" header="Order Detail" [modal]="true" [style]="{width:'620px'}">
      <ng-container *ngIf="selectedOrder()">
        <div class="order-meta">
          <div><strong>Order:</strong> <code>{{ selectedOrder()!.orderNumber }}</code></div>
          <div><strong>Customer:</strong> {{ selectedOrder()!.customerName }}</div>
          <div><strong>Date:</strong> {{ selectedOrder()!.orderDate | date:'medium' }}</div>
          <div><strong>Status:</strong> <p-tag [value]="selectedOrder()!.status" [severity]="getStatusSeverity(selectedOrder()!.status)" /></div>
        </div>
        <p-divider />
        <p-table [value]="selectedOrder()!.items" styleClass="p-datatable-sm">
          <ng-template pTemplate="header">
            <tr><th>Product</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-i>
            <tr>
              <td>{{ i.productName }}</td>
              <td><code>{{ i.sku }}</code></td>
              <td>{{ i.quantity }}</td>
              <td>{{ i.unitPrice | currency }}</td>
              <td>{{ i.subtotal | currency }}</td>
            </tr>
          </ng-template>
          <ng-template pTemplate="footer">
            <tr><td colspan="4" class="text-right"><strong>Total</strong></td><td><strong>{{ selectedOrder()!.total | currency }}</strong></td></tr>
          </ng-template>
        </p-table>
      </ng-container>
    </p-dialog>

    <!-- Status Update Dialog -->
    <p-dialog [(visible)]="statusDialogVisible" header="Update Status" [modal]="true" [style]="{width:'360px'}">
      <div class="field" style="padding:1rem 0">
        <label style="font-weight:600;display:block;margin-bottom:.5rem">New Status</label>
        <p-select [(ngModel)]="newStatus" [options]="statusOptions" styleClass="w-full" />
      </div>
      <ng-template pTemplate="footer">
        <button pButton label="Cancel" class="p-button-text" (click)="statusDialogVisible = false"></button>
        <button pButton label="Update" icon="pi pi-check" [loading]="saving()" (click)="updateStatus()"></button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`.page-header{margin-bottom:1rem}.page-title{font-size:1.5rem;font-weight:700;margin:0}.order-meta{display:grid;grid-template-columns:1fr 1fr;gap:.75rem 2rem;margin-bottom:.5rem}code{font-size:.8rem;background:var(--p-surface-hover);padding:2px 6px;border-radius:4px}`]
})
export class OrdersComponent implements OnInit {
  private svc = inject(OrdersService);
  private msg = inject(MessageService);
  auth = inject(AuthService);

  orders = signal<Order[]>([]);
  totalRecords = signal(0);
  loading = signal(false);
  saving = signal(false);
  selectedOrder = signal<OrderDetail | null>(null);

  detailVisible = false;
  statusDialogVisible = false;
  editingOrderId = '';
  newStatus = '';
  filterStatus = '';
  searchText = '';
  dateRange: Date[] | null = null;

  get canEdit() { return this.auth.hasAnyRole('Admin', 'Manager'); }

  statusOptions = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  ngOnInit() { }

  loadData(event: TableLazyLoadEvent) {
    this.loading.set(true);
    const page = Math.floor((event.first ?? 0) / (event.rows ?? 10)) + 1;
    this.svc.getAll({
      page, pageSize: event.rows ?? 10, search: this.searchText,
      status: this.filterStatus || undefined,
      from: this.dateRange?.[0]?.toISOString(),
      to: this.dateRange?.[1]?.toISOString(),
      sortField: event.sortField ?? 'orderDate',
      sortOrder: event.sortOrder === 1 ? 'asc' : 'desc'
    }).subscribe(r => { this.orders.set(r.items); this.totalRecords.set(r.totalCount); this.loading.set(false); });
  }

  onFilter() {
    this.svc.getAll({ page: 1, pageSize: 10, search: this.searchText, status: this.filterStatus || undefined }).subscribe(r => { this.orders.set(r.items); this.totalRecords.set(r.totalCount); });
  }

  viewOrder(o: Order) {
    this.svc.getById(o.id).subscribe(detail => { this.selectedOrder.set(detail); this.detailVisible = true; });
  }

  editStatus(o: Order) {
    this.editingOrderId = o.id;
    this.newStatus = o.status;
    this.statusDialogVisible = true;
  }

  updateStatus() {
    this.saving.set(true);
    this.svc.updateStatus(this.editingOrderId, this.newStatus).subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Updated' }); this.statusDialogVisible = false; this.onFilter(); this.saving.set(false); },
      error: () => { this.msg.add({ severity: 'error', summary: 'Error' }); this.saving.set(false); }
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    const map: Record<string, any> = { Delivered: 'success', Processing: 'info', Pending: 'warn', Cancelled: 'danger', Shipped: 'secondary' };
    return map[status] ?? 'secondary';
  }
}
