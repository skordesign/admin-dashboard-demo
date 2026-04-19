import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ToolbarModule } from 'primeng/toolbar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { User, UsersService } from './users.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, PasswordModule, TagModule, CheckboxModule, ToggleSwitchModule, ToolbarModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="page-header"><h2 class="page-title">User Management</h2></div>

    <p-toolbar styleClass="mb-3">
      <ng-template pTemplate="start">
        <button pButton label="New User" icon="pi pi-plus" (click)="openDialog()"></button>
      </ng-template>
    </p-toolbar>

    <p-table [value]="users()" [loading]="loading()" [rowHover]="true" styleClass="p-datatable-gridlines p-datatable-striped">
      <ng-template pTemplate="header">
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Roles</th>
          <th>Status</th>
          <th style="width:120px">Actions</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-u>
        <tr>
          <td>
            <div class="user-row">
              <span class="avatar">{{ u.firstName[0] }}{{ u.lastName[0] }}</span>
              {{ u.fullName }}
            </div>
          </td>
          <td>{{ u.email }}</td>
          <td>
            <p-tag *ngFor="let r of u.roles" [value]="r" [severity]="getRoleSeverity(r)" styleClass="mr-1" />
          </td>
          <td><p-tag [value]="u.isActive ? 'Active' : 'Inactive'" [severity]="u.isActive ? 'success' : 'secondary'" /></td>
          <td>
            <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm mr-1" (click)="openDialog(u)"></button>
            <button pButton icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger" (click)="deleteUser(u)"></button>
          </td>
        </tr>
      </ng-template>
    </p-table>

    <p-dialog [(visible)]="dialogVisible" [header]="editingUser ? 'Edit User' : 'New User'"
      [modal]="true" [style]="{width:'460px'}">
      <form [formGroup]="form" class="dialog-form">
        <div class="field-row">
          <div class="field"><label>First Name *</label><input pInputText formControlName="firstName" class="w-full" /></div>
          <div class="field"><label>Last Name *</label><input pInputText formControlName="lastName" class="w-full" /></div>
        </div>
        <div class="field"><label>Email *</label><input pInputText formControlName="email" class="w-full" [readonly]="!!editingUser" /></div>
        <div class="field" *ngIf="!editingUser">
          <label>Password *</label>
          <p-password formControlName="password" [toggleMask]="true" styleClass="w-full" inputStyleClass="w-full" />
        </div>
        <div class="field">
          <label>Roles</label>
          <div class="roles-grid">
            <label *ngFor="let r of availableRoles" class="role-option">
              <p-checkbox [value]="r" formControlName="roles" />
              <span>{{ r }}</span>
            </label>
          </div>
        </div>
        <div class="field" *ngIf="editingUser">
          <label>Active</label>
          <p-toggleswitch formControlName="isActive" />
        </div>
      </form>
      <ng-template pTemplate="footer">
        <button pButton label="Cancel" class="p-button-text" (click)="dialogVisible = false"></button>
        <button pButton label="Save" icon="pi pi-check" [loading]="saving()" [disabled]="form.invalid" (click)="save()"></button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`.page-header{margin-bottom:1rem}.page-title{font-size:1.5rem;font-weight:700;margin:0}.dialog-form{display:flex;flex-direction:column;gap:1rem;padding:.5rem 0}.field{display:flex;flex-direction:column;gap:.4rem}.field label{font-size:.875rem;font-weight:600}.field-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.user-row{display:flex;align-items:center;gap:.5rem}.avatar{width:32px;height:32px;border-radius:50%;background:var(--p-primary-100);color:var(--p-primary-700);display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;flex-shrink:0}.roles-grid{display:flex;gap:1rem;flex-wrap:wrap}`]
})
export class UsersComponent implements OnInit {
  private svc = inject(UsersService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);
  private fb = inject(FormBuilder);

  users = signal<User[]>([]);
  loading = signal(false);
  saving = signal(false);
  dialogVisible = false;
  editingUser: User | null = null;
  availableRoles = ['Admin', 'Manager', 'Viewer'];

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    roles: [[] as string[]],
    isActive: [true]
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe(users => { this.users.set(users); this.loading.set(false); });
  }

  openDialog(u?: User) {
    this.editingUser = u ?? null;
    if (u) {
      this.form.patchValue({ firstName: u.firstName, lastName: u.lastName, email: u.email, roles: u.roles, isActive: u.isActive });
      this.form.get('password')?.clearValidators();
    } else {
      this.form.reset({ isActive: true, roles: [] });
      this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    }
    this.form.get('password')?.updateValueAndValidity();
    this.dialogVisible = true;
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value as any;
    const obs = this.editingUser ? this.svc.update(this.editingUser.id, val) : this.svc.create(val);
    obs.subscribe({
      next: () => { this.msg.add({ severity: 'success', summary: 'Saved' }); this.dialogVisible = false; this.load(); this.saving.set(false); },
      error: () => { this.msg.add({ severity: 'error', summary: 'Error' }); this.saving.set(false); }
    });
  }

  deleteUser(u: User) {
    this.confirm.confirm({
      message: `Delete user "${u.fullName}"?`, header: 'Confirm', icon: 'pi pi-exclamation-triangle',
      accept: () => this.svc.delete(u.id).subscribe({ next: () => { this.msg.add({ severity: 'success', summary: 'Deleted' }); this.load(); } })
    });
  }

  getRoleSeverity(role: string): 'danger' | 'warn' | 'secondary' {
    return role === 'Admin' ? 'danger' : role === 'Manager' ? 'warn' : 'secondary';
  }
}
