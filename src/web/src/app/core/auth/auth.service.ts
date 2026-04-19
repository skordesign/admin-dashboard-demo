import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResult, LoginRequest } from './auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<AuthResult | null>(this.loadFromStorage());

  login(request: LoginRequest) {
    return this.http.post<AuthResult>(`${environment.apiUrl}/auth/login`, request).pipe(
      tap(result => {
        localStorage.setItem('auth', JSON.stringify(result));
        this.currentUser.set(result);
      })
    );
  }

  refresh() {
    const stored = this.loadFromStorage();
    if (!stored) return null;
    return this.http.post<AuthResult>(`${environment.apiUrl}/auth/refresh`, { refreshToken: stored.refreshToken }).pipe(
      tap(result => {
        localStorage.setItem('auth', JSON.stringify(result));
        this.currentUser.set(result);
      })
    );
  }

  logout() {
    this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe();
    localStorage.removeItem('auth');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  get token(): string | null {
    return this.loadFromStorage()?.accessToken ?? null;
  }

  get isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  hasRole(role: string): boolean {
    return this.currentUser()?.roles.includes(role) ?? false;
  }

  hasAnyRole(...roles: string[]): boolean {
    return roles.some(r => this.hasRole(r));
  }

  private loadFromStorage(): AuthResult | null {
    try {
      const raw = localStorage.getItem('auth');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
