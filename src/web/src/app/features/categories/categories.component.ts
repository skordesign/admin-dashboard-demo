import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TreeTableModule } from 'primeng/treetable';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToolbarModule } from 'primeng/toolbar';
import { BadgeModule } from 'primeng/badge';
import { MessageService, ConfirmationService, TreeNode } from 'primeng/api';
import { CategoriesService, Category } from './categories.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TreeTableModule, ButtonModule, DialogModule, InputTextModule, SelectModule, ToastModule, ConfirmDialogModule, ToolbarModule, BadgeModule],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="page-header"><h2 class="page-title">Categories</h2></div>

    <p-toolbar styleClass="mb-3">
      <ng-template pTemplate="start">
        <button pButton label="New Category" icon="pi pi-plus" *ngIf="canEdit" (click)="openDialog()"></button>
      </ng-template>
    </p-toolbar>

    <p-treeTable [value]="treeNodes()" [loading]="loading()" styleClass="p-treetable-gridlines">
      <ng-template pTemplate="header">
        <tr>
          <th>Name</th>
          <th>Description</th>
          <th style="width:100px">Products</th>
          <th style="width:120px" *ngIf="canEdit">Actions</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-rowNode let-rowData="rowData">
        <tr [ttRow]="rowNode">
          <td>
            <p-treeTableToggler [rowNode]="rowNode" />
            <i [class]="rowData.iconClass || 'pi pi-tag'" style="margin-right:.5rem;color:var(--p-primary-color)"></i>
            {{ rowData.name }}
          </td>
          <td>{{ rowData.description || '—' }}</td>
          <td><p-badge [value]="rowData.productCount" severity="secondary" /></td>
          <td *ngIf="canEdit">
            <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm mr-1" (click)="openDialog(rowData)"></button>
            <button pButton icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger" (click)="deleteCategory(rowData)"></button>
          </td>
        </tr>
      </ng-template>
    </p-treeTable>

    <p-dialog [(visible)]="dialogVisible" [header]="editingCat ? 'Edit Category' : 'New Category'"
      [modal]="true" [style]="{width:'440px'}">
      <form [formGroup]="form" class="dialog-form">
        <div class="field">
          <label>Name *</label>
          <input pInputText formControlName="name" class="w-full" placeholder="Category name" />
        </div>
        <div class="field">
          <label>Description</label>
          <input pInputText formControlName="description" class="w-full" placeholder="Optional description" />
        </div>
        <div class="field">
          <label>Icon Class</label>
          <input pInputText formControlName="iconClass" class="w-full" placeholder="e.g. pi pi-box" />
        </div>
        <div class="field">
          <label>Parent Category</label>
          <p-select formControlName="parentId" [options]="parentOptions()" optionLabel="name" optionValue="id" placeholder="None (top-level)" styleClass="w-full" [showClear]="true" />
        </div>
      </form>
      <ng-template pTemplate="footer">
        <button pButton label="Cancel" class="p-button-text" (click)="dialogVisible = false"></button>
        <button pButton label="Save" icon="pi pi-check" [loading]="saving()" [disabled]="form.invalid" (click)="save()"></button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`.page-header{margin-bottom:1rem}.page-title{font-size:1.5rem;font-weight:700;margin:0}.dialog-form{display:flex;flex-direction:column;gap:1rem;padding:.5rem 0}.field{display:flex;flex-direction:column;gap:.4rem}.field label{font-size:.875rem;font-weight:600}`]
})
export class CategoriesComponent implements OnInit {
  private svc = inject(CategoriesService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  categories = signal<Category[]>([]);
  treeNodes = signal<TreeNode[]>([]);
  loading = signal(false);
  saving = signal(false);
  dialogVisible = false;
  editingCat: Category | null = null;

  get canEdit() { return this.auth.hasAnyRole('Admin', 'Manager'); }

  parentOptions = signal<{ id: string; name: string }[]>([]);

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    iconClass: [''],
    parentId: [null as string | null]
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe(cats => {
      this.categories.set(cats);
      this.treeNodes.set(this.toTreeNodes(cats));
      this.parentOptions.set(cats.flatMap(c => [{ id: c.id, name: c.name }, ...c.children.map(ch => ({ id: ch.id, name: `  ${ch.name}` }))]));
      this.loading.set(false);
    });
  }

  private toTreeNodes(cats: Category[]): TreeNode[] {
    return cats.map(c => ({ data: c, children: this.toTreeNodes(c.children), expanded: true }));
  }

  openDialog(cat?: Category) {
    this.editingCat = cat ?? null;
    this.form.reset(cat ? { name: cat.name, description: cat.description ?? '', iconClass: cat.iconClass ?? '', parentId: cat.parentId ?? null } : {});
    this.dialogVisible = true;
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value as any;
    const obs = this.editingCat ? this.svc.update(this.editingCat.id, { ...val, id: this.editingCat.id }) : this.svc.create(val);
    obs.subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Saved' }); this.dialogVisible = false; this.load(); this.saving.set(false); },
      error: () => { this.msg.add({ severity: 'error', summary: 'Error', detail: 'Failed to save' }); this.saving.set(false); }
    });
  }

  deleteCategory(cat: Category) {
    this.confirm.confirm({
      message: `Delete "${cat.name}"?`, header: 'Confirm', icon: 'pi pi-exclamation-triangle',
      accept: () => this.svc.delete(cat.id).subscribe({ next: () => { this.msg.add({ severity: 'success', summary: 'Deleted' }); this.load(); } })
    });
  }
}
