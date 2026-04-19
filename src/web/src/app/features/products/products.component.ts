import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { TextareaModule } from 'primeng/textarea';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Product, ProductsService } from './products.service';
import { CategoriesService, Category } from '../categories/categories.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    TableModule, ButtonModule, DialogModule, InputTextModule, InputNumberModule,
    SelectModule, TagModule, ConfirmDialogModule, ToastModule, ToolbarModule, TextareaModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />

    <div class="page-header">
      <h2 class="page-title">Products</h2>
    </div>

    <p-toolbar styleClass="mb-3">
      <ng-template pTemplate="start">
        <button pButton label="New Product" icon="pi pi-plus" class="mr-2"
          *ngIf="canEdit" (click)="openDialog()"></button>
        <button pButton label="Delete Selected" icon="pi pi-trash" severity="danger"
          *ngIf="canEdit && selected().length > 0" (click)="bulkDelete()"></button>
      </ng-template>
      <ng-template pTemplate="end">
        <input pInputText placeholder="Search..." [(ngModel)]="searchText" (input)="onSearch()" class="p-inputtext-sm" />
      </ng-template>
    </p-toolbar>

    <p-table
      [value]="products()" [lazy]="true" (onLazyLoad)="loadData($event)"
      [totalRecords]="totalRecords()" [rows]="10" [paginator]="true"
      [loading]="loading()" [sortField]="sortField" [sortOrder]="1"
      [(selection)]="selectedArr" dataKey="id" [rowHover]="true"
      styleClass="p-datatable-gridlines p-datatable-striped">
      <ng-template pTemplate="header">
        <tr>
          <th *ngIf="canEdit" style="width:3rem"><p-tableHeaderCheckbox /></th>
          <th style="width:70px">Image</th>
          <th pSortableColumn="name">Name <p-sortIcon field="name" /></th>
          <th>SKU</th>
          <th>Category</th>
          <th pSortableColumn="price">Price <p-sortIcon field="price" /></th>
          <th pSortableColumn="stock">Stock <p-sortIcon field="stock" /></th>
          <th>Status</th>
          <th style="width:120px">Actions</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-p>
        <tr>
          <td *ngIf="canEdit"><p-tableCheckbox [value]="p" /></td>
          <td><img [src]="p.imageUrl || 'https://placehold.co/50x50'" width="40" height="40" style="border-radius:6px;object-fit:cover" /></td>
          <td><strong>{{ p.name }}</strong></td>
          <td><code>{{ p.sku }}</code></td>
          <td>{{ p.categoryName }}</td>
          <td>{{ p.price | currency }}</td>
          <td>{{ p.stock }}</td>
          <td><p-tag [value]="p.status" [severity]="getStockSeverity(p.status)" /></td>
          <td>
            <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm mr-1" *ngIf="canEdit" (click)="openDialog(p)"></button>
            <button pButton icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger" *ngIf="canEdit" (click)="deleteOne(p)"></button>
          </td>
        </tr>
      </ng-template>
      <ng-template pTemplate="emptymessage">
        <tr><td [attr.colspan]="canEdit ? 9 : 8" class="text-center p-4">No products found.</td></tr>
      </ng-template>
    </p-table>

    <!-- Product Dialog -->
    <p-dialog [(visible)]="dialogVisible" [header]="editingProduct ? 'Edit Product' : 'New Product'"
      [modal]="true" [style]="{width:'560px'}" [draggable]="false">
      <form [formGroup]="form" class="dialog-form">
        <div class="field-row">
          <div class="field">
            <label>Name *</label>
            <input pInputText formControlName="name" placeholder="Product name" class="w-full" />
          </div>
          <div class="field">
            <label>SKU *</label>
            <input pInputText formControlName="sku" placeholder="e.g. PRD-001" class="w-full" />
          </div>
        </div>
        <div class="field">
          <label>Category *</label>
          <p-select formControlName="categoryId" [options]="flatCategories()" optionLabel="name" optionValue="id" placeholder="Select category" styleClass="w-full" />
        </div>
        <div class="field-row">
          <div class="field">
            <label>Price *</label>
            <p-inputnumber formControlName="price" mode="currency" currency="USD" styleClass="w-full" />
          </div>
          <div class="field">
            <label>Stock *</label>
            <p-inputnumber formControlName="stock" [min]="0" styleClass="w-full" />
          </div>
        </div>
        <div class="field">
          <label>Image URL</label>
          <input pInputText formControlName="imageUrl" placeholder="https://..." class="w-full" />
        </div>
        <div class="field">
          <label>Description</label>
          <textarea pTextarea formControlName="description" rows="3" class="w-full" placeholder="Product description..."></textarea>
        </div>
      </form>
      <ng-template pTemplate="footer">
        <button pButton label="Cancel" class="p-button-text" (click)="dialogVisible = false"></button>
        <button pButton label="Save" icon="pi pi-check" [loading]="saving()" [disabled]="form.invalid" (click)="save()"></button>
      </ng-template>
    </p-dialog>
  `,
  styleUrl: './products.component.scss'
})
export class ProductsComponent implements OnInit {
  private svc = inject(ProductsService);
  private catSvc = inject(CategoriesService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  products = signal<Product[]>([]);
  totalRecords = signal(0);
  loading = signal(false);
  saving = signal(false);
  selected = signal<Product[]>([]);
  selectedArr: Product[] = [];
  categories = signal<Category[]>([]);
  flatCategories = signal<{ id: string; name: string }[]>([]);

  dialogVisible = false;
  editingProduct: Product | null = null;
  searchText = '';
  sortField = 'name';
  sortOrder = 'asc';
  currentPage = 1;

  get canEdit() { return this.auth.hasAnyRole('Admin', 'Manager'); }

  form = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    categoryId: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    imageUrl: [''],
    description: ['']
  });

  ngOnInit() {
    this.catSvc.getAll().subscribe(cats => {
      this.categories.set(cats);
      this.flatCategories.set(this.flattenCategories(cats));
    });
  }

  private flattenCategories(cats: Category[], prefix = ''): { id: string; name: string }[] {
    return cats.flatMap(c => [
      { id: c.id, name: prefix + c.name },
      ...this.flattenCategories(c.children, prefix + '  ')
    ]);
  }

  loadData(event: TableLazyLoadEvent) {
    this.loading.set(true);
    const page = Math.floor((event.first ?? 0) / (event.rows ?? 10)) + 1;
    this.currentPage = page;
    if (event.sortField) { this.sortField = event.sortField as string; this.sortOrder = event.sortOrder === 1 ? 'asc' : 'desc'; }
    this.svc.getAll({ page, pageSize: event.rows ?? 10, search: this.searchText, sortField: this.sortField, sortOrder: this.sortOrder })
      .subscribe(r => { this.products.set(r.items); this.totalRecords.set(r.totalCount); this.loading.set(false); });
  }

  onSearch() {
    this.svc.getAll({ page: 1, pageSize: 10, search: this.searchText })
      .subscribe(r => { this.products.set(r.items); this.totalRecords.set(r.totalCount); });
  }

  openDialog(product?: Product) {
    this.editingProduct = product ?? null;
    if (product) {
      this.form.patchValue({ name: product.name, sku: product.sku, categoryId: product.categoryId, price: product.price, stock: product.stock, imageUrl: product.imageUrl ?? '', description: product.description ?? '' });
    } else {
      this.form.reset({ price: 0, stock: 0 });
    }
    this.dialogVisible = true;
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value as any;
    const obs = this.editingProduct
      ? this.svc.update(this.editingProduct.id, { ...val, id: this.editingProduct.id })
      : this.svc.create(val);
    obs.subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: 'Saved', detail: 'Product saved successfully' });
        this.dialogVisible = false;
        this.onSearch();
        this.saving.set(false);
      },
      error: () => { this.msg.add({ severity: 'error', summary: 'Error', detail: 'Failed to save product' }); this.saving.set(false); }
    });
  }

  deleteOne(p: Product) {
    this.confirm.confirm({
      message: `Delete "${p.name}"?`, header: 'Confirm', icon: 'pi pi-exclamation-triangle',
      accept: () => this.svc.delete(p.id).subscribe({ next: () => { this.msg.add({ severity: 'success', summary: 'Deleted' }); this.onSearch(); } })
    });
  }

  bulkDelete() {
    this.confirm.confirm({
      message: `Delete ${this.selectedArr.length} selected products?`, header: 'Confirm', icon: 'pi pi-exclamation-triangle',
      accept: () => this.svc.bulkDelete(this.selectedArr.map(p => p.id)).subscribe({ next: () => { this.msg.add({ severity: 'success', summary: 'Deleted' }); this.selectedArr = []; this.selected.set([]); this.onSearch(); } })
    });
  }

  getStockSeverity(status: string): 'success' | 'warn' | 'danger' {
    return status === 'InStock' ? 'success' : status === 'LowStock' ? 'warn' : 'danger';
  }
}
