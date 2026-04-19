import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DividerModule } from 'primeng/divider';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Customer, CustomerDetail, CustomersService } from './customers.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, TagModule, ToolbarModule, ToastModule, ConfirmDialogModule, ToggleSwitchModule, DividerModule],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="page-header"><h2 class="page-title">Customers</h2></div>

    <p-toolbar styleClass="mb-3">
      <ng-template pTemplate="start">
        <button pButton label="New Customer" icon="pi pi-plus" *ngIf="canEdit" (click)="openDialog()"></button>
      </ng-template>
      <ng-template pTemplate="end">
        <input class="p-inputtext p-inputtext-sm" placeholder="Search name or email..." [(ngModel)]="searchText" (input)="onSearch()" />
      </ng-template>
    </p-toolbar>

    <p-table [value]="customers()" [lazy]="true" (onLazyLoad)="loadData($event)"
      [totalRecords]="totalRecords()" [rows]="10" [paginator]="true" [loading]="loading()"
      [rowHover]="true" styleClass="p-datatable-gridlines p-datatable-striped">
      <ng-template pTemplate="header">
        <tr>
          <th pSortableColumn="firstName">Name <p-sortIcon field="firstName" /></th>
          <th pSortableColumn="email">Email <p-sortIcon field="email" /></th>
          <th>Phone</th>
          <th>Location</th>
          <th>Orders</th>
          <th>Status</th>
          <th style="width:120px" *ngIf="canEdit">Actions</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-c>
        <tr>
          <td>
            <div class="customer-name">
              <span class="avatar">{{ c.firstName[0] }}{{ c.lastName[0] }}</span>
              {{ c.firstName }} {{ c.lastName }}
            </div>
          </td>
          <td>{{ c.email }}</td>
          <td>{{ c.phone || '—' }}</td>
          <td>{{ c.city ? c.city + ', ' + c.country : '—' }}</td>
          <td>{{ c.orderCount }}</td>
          <td><p-tag [value]="c.isActive ? 'Active' : 'Inactive'" [severity]="c.isActive ? 'success' : 'secondary'" /></td>
          <td *ngIf="canEdit">
            <button pButton icon="pi pi-eye" class="p-button-text p-button-sm mr-1" (click)="viewCustomer(c)"></button>
            <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm mr-1" (click)="openDialog(c)"></button>
            <button pButton icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger" (click)="deleteCustomer(c)"></button>
          </td>
        </tr>
      </ng-template>
    </p-table>

    <!-- Customer Form Dialog -->
    <p-dialog [(visible)]="dialogVisible" [header]="editingCustomer ? 'Edit Customer' : 'New Customer'"
      [modal]="true" [style]="{width:'520px'}">
      <form [formGroup]="form" class="dialog-form">
        <div class="field-row">
          <div class="field"><label>First Name *</label><input pInputText formControlName="firstName" class="w-full" /></div>
          <div class="field"><label>Last Name *</label><input pInputText formControlName="lastName" class="w-full" /></div>
        </div>
        <div class="field"><label>Email *</label><input pInputText formControlName="email" class="w-full" /></div>
        <div class="field-row">
          <div class="field"><label>Phone</label><input pInputText formControlName="phone" class="w-full" /></div>
          <div class="field"><label>City</label><input pInputText formControlName="city" class="w-full" /></div>
        </div>
        <div class="field-row">
          <div class="field"><label>Country</label><input pInputText formControlName="country" class="w-full" /></div>
          <div class="field"><label>Address</label><input pInputText formControlName="address" class="w-full" /></div>
        </div>
        <div class="field" *ngIf="editingCustomer">
          <label>Active</label>
          <p-toggleswitch formControlName="isActive" />
        </div>
      </form>
      <ng-template pTemplate="footer">
        <button pButton label="Cancel" class="p-button-text" (click)="dialogVisible = false"></button>
        <button pButton label="Save" icon="pi pi-check" [loading]="saving()" [disabled]="form.invalid" (click)="save()"></button>
      </ng-template>
    </p-dialog>

    <!-- Customer Detail Dialog -->
    <p-dialog [(visible)]="detailVisible" [header]="'Customer: ' + (detailCustomer()?.firstName ?? '')"
      [modal]="true" [style]="{width:'580px'}">
      <ng-container *ngIf="detailCustomer()">
        <div class="customer-detail-grid">
          <div><strong>Email:</strong> {{ detailCustomer()!.email }}</div>
          <div><strong>Phone:</strong> {{ detailCustomer()!.phone || '—' }}</div>
          <div><strong>City:</strong> {{ detailCustomer()!.city || '—' }}</div>
          <div><strong>Country:</strong> {{ detailCustomer()!.country || '—' }}</div>
          <div><strong>Status:</strong> <p-tag [value]="detailCustomer()!.isActive ? 'Active' : 'Inactive'" [severity]="detailCustomer()!.isActive ? 'success' : 'secondary'" /></div>
        </div>
        <p-divider align="left"><span style="font-weight:600">Recent Orders</span></p-divider>
        <p-table [value]="detailCustomer()!.recentOrders" styleClass="p-datatable-sm">
          <ng-template pTemplate="header"><tr><th>Order</th><th>Status</th><th>Total</th><th>Date</th></tr></ng-template>
          <ng-template pTemplate="body" let-o>
            <tr><td><code>{{ o.orderNumber }}</code></td><td><p-tag [value]="o.status" /></td><td>{{ o.total | currency }}</td><td>{{ o.orderDate | date:'mediumDate' }}</td></tr>
          </ng-template>
        </p-table>
      </ng-container>
    </p-dialog>
  `,
  styles: [`.page-header{margin-bottom:1rem}.page-title{font-size:1.5rem;font-weight:700;margin:0}.dialog-form{display:flex;flex-direction:column;gap:1rem;padding:.5rem 0}.field{display:flex;flex-direction:column;gap:.4rem}.field label{font-size:.875rem;font-weight:600}.field-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.customer-name{display:flex;align-items:center;gap:.5rem}.avatar{width:32px;height:32px;border-radius:50%;background:var(--p-primary-100);color:var(--p-primary-700);display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;flex-shrink:0}.customer-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:.75rem 2rem;margin-bottom:.5rem}code{font-size:.8rem;background:var(--p-surface-hover);padding:2px 6px;border-radius:4px}`]
})
export class CustomersComponent implements OnInit {
  private svc = inject(CustomersService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  customers = signal<Customer[]>([]);
  totalRecords = signal(0);
  loading = signal(false);
  saving = signal(false);
  detailCustomer = signal<CustomerDetail | null>(null);

  dialogVisible = false;
  detailVisible = false;
  editingCustomer: Customer | null = null;
  searchText = '';

  get canEdit() { return this.auth.hasAnyRole('Admin', 'Manager'); }

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''], city: [''], country: [''], address: [''], isActive: [true]
  });

  ngOnInit() {}

  loadData(event: TableLazyLoadEvent) {
    this.loading.set(true);
    const page = Math.floor((event.first ?? 0) / (event.rows ?? 10)) + 1;
    this.svc.getAll({ page, pageSize: event.rows ?? 10, search: this.searchText, sortField: event.sortField ?? 'firstName', sortOrder: event.sortOrder === 1 ? 'asc' : 'desc' })
      .subscribe(r => { this.customers.set(r.items); this.totalRecords.set(r.totalCount); this.loading.set(false); });
  }

  onSearch() {
    this.svc.getAll({ page: 1, pageSize: 10, search: this.searchText }).subscribe(r => { this.customers.set(r.items); this.totalRecords.set(r.totalCount); });
  }

  viewCustomer(c: Customer) {
    this.svc.getById(c.id).subscribe(detail => { this.detailCustomer.set(detail); this.detailVisible = true; });
  }

  openDialog(c?: Customer) {
    this.editingCustomer = c ?? null;
    this.form.reset(c ? { firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone ?? '', city: c.city ?? '', country: c.country ?? '', isActive: c.isActive } : { isActive: true });
    this.dialogVisible = true;
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value as any;
    const obs = this.editingCustomer ? this.svc.update(this.editingCustomer.id, val) : this.svc.create(val);
    obs.subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Saved' }); this.dialogVisible = false; this.onSearch(); this.saving.set(false); },
      error: () => { this.msg.add({ severity: 'error', summary: 'Error' }); this.saving.set(false); }
    });
  }

  deleteCustomer(c: Customer) {
    this.confirm.confirm({
      message: `Delete ${c.firstName} ${c.lastName}?`, header: 'Confirm', icon: 'pi pi-exclamation-triangle',
      accept: () => this.svc.delete(c.id).subscribe({ next: () => { this.msg.add({ severity: 'success', summary: 'Deleted' }); this.onSearch(); } })
    });
  }
}
