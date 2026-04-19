import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, PasswordModule, ButtonModule, MessageModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-brand">
          <i class="pi pi-bolt brand-icon"></i>
          <h1 class="brand-title">SmartHub</h1>
          <p class="brand-subtitle">Admin Dashboard</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="login-form">
          <div class="field">
            <label for="email">Email</label>
            <input pInputText id="email" formControlName="email" placeholder="admin@smarthub.com" class="w-full" autocomplete="email" />
          </div>

          <div class="field">
            <label for="password">Password</label>
            <p-password id="password" formControlName="password" [feedback]="false" [toggleMask]="true" styleClass="w-full" inputStyleClass="w-full" placeholder="••••••••" />
          </div>

          <p-message *ngIf="error()" severity="error" [text]="error()!" styleClass="w-full mb-3" />

          <button pButton type="submit" label="Sign In" icon="pi pi-sign-in" class="w-full"
            [loading]="loading()" [disabled]="form.invalid || loading()">
          </button>
        </form>

        <div class="demo-hint">
          <p><strong>Demo accounts:</strong></p>
          <p>admin&#64;smarthub.com / Admin&#64;123</p>
          <p>manager&#64;smarthub.com / Admin&#64;123</p>
          <p>viewer&#64;smarthub.com / Admin&#64;123</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--p-primary-900) 0%, var(--p-primary-600) 100%);
    }
    .login-card {
      background: var(--p-surface-card);
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .login-brand { text-align: center; margin-bottom: 2rem; }
    .brand-icon { font-size: 3rem; color: var(--p-primary-color); }
    .brand-title { margin: 0.5rem 0 0.25rem; font-size: 1.8rem; font-weight: 700; }
    .brand-subtitle { margin: 0; color: var(--p-text-secondary-color); }
    .login-form { display: flex; flex-direction: column; gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    .field label { font-size: 0.875rem; font-weight: 600; color: var(--p-text-color); }
    .demo-hint { margin-top: 1.5rem; padding: 0.75rem 1rem; background: var(--p-surface-hover); border-radius: 8px; font-size: 0.8rem; color: var(--p-text-secondary-color); }
    .demo-hint p { margin: 0.2rem 0; }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    email: ['admin@smarthub.com', [Validators.required, Validators.email]],
    password: ['Admin@123', Validators.required]
  });

  loading = signal(false);
  error = signal<string | null>(null);

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    const { email, password } = this.form.value;
    this.auth.login({ email: email!, password: password! }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => { this.error.set('Invalid email or password'); this.loading.set(false); }
    });
  }
}
