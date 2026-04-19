import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarModule } from 'primeng/sidebar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    SidebarModule, ButtonModule, AvatarModule, MenuModule, BadgeModule,
    ToastModule, ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />

    <div class="layout-wrapper" [class.layout-sidebar-collapsed]="sidebarCollapsed()">
      <!-- Sidebar -->
      <aside class="layout-sidebar">
        <div class="sidebar-header">
          <div class="brand" *ngIf="!sidebarCollapsed()">
            <i class="pi pi-bolt brand-icon"></i>
            <span class="brand-name">SmartHub</span>
          </div>
          <button pButton [icon]="sidebarCollapsed() ? 'pi pi-angle-right' : 'pi pi-angle-left'"
            class="p-button-text p-button-rounded toggle-btn" (click)="sidebarCollapsed.set(!sidebarCollapsed())">
          </button>
        </div>

        <nav class="sidebar-nav">
          <a *ngFor="let item of navItems" [routerLink]="item.route" routerLinkActive="active"
            class="nav-item" [title]="item.label">
            <i [class]="'nav-icon ' + item.icon"></i>
            <span class="nav-label" *ngIf="!sidebarCollapsed()">{{ item.label }}</span>
          </a>
        </nav>

        <div class="sidebar-footer" *ngIf="!sidebarCollapsed()">
          <div class="user-info">
            <p-avatar [label]="userInitials" styleClass="user-avatar" shape="circle" />
            <div class="user-details">
              <span class="user-name">{{ auth.currentUser()?.fullName }}</span>
              <span class="user-role">{{ auth.currentUser()?.roles?.[0] }}</span>
            </div>
            <button pButton icon="pi pi-sign-out" class="p-button-text p-button-rounded p-button-sm logout-btn"
              (click)="auth.logout()" title="Logout">
            </button>
          </div>
        </div>
      </aside>

      <!-- Main content -->
      <div class="layout-main">
        <header class="layout-topbar">
          <div class="topbar-left">
            <button pButton icon="pi pi-bars" class="p-button-text" (click)="sidebarCollapsed.set(!sidebarCollapsed())"></button>
          </div>
          <div class="topbar-right">
            <span class="env-badge">Dev</span>
            <p-avatar [label]="userInitials" shape="circle" styleClass="topbar-avatar" (click)="userMenu.toggle($event)" [style]="{'cursor':'pointer'}" />
            <p-menu #userMenu [popup]="true" [model]="userMenuItems" />
          </div>
        </header>
        <main class="layout-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  auth = inject(AuthService);
  sidebarCollapsed = signal(false);

  navItems = [
    { label: 'Dashboard', route: '/dashboard', icon: 'pi pi-home' },
    { label: 'Products', route: '/products', icon: 'pi pi-box' },
    { label: 'Categories', route: '/categories', icon: 'pi pi-tags' },
    { label: 'Orders', route: '/orders', icon: 'pi pi-shopping-cart' },
    { label: 'Customers', route: '/customers', icon: 'pi pi-users' },
    ...(this.auth.hasRole('Admin') ? [{ label: 'Users', route: '/users', icon: 'pi pi-user-edit' }] : [])
  ];

  userMenuItems: MenuItem[] = [
    { label: this.auth.currentUser()?.fullName ?? '', disabled: true },
    { separator: true },
    { label: 'Logout', icon: 'pi pi-sign-out', command: () => this.auth.logout() }
  ];

  get userInitials(): string {
    const user = this.auth.currentUser();
    if (!user) return '?';
    return (user.fullName.split(' ').map(n => n[0]).join('') ?? '?').toUpperCase();
  }
}
