import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Role,
  SuccessResponse
} from '../models/api.models';

export interface StoredUser {
  userId: number;
  nom: string;
  email: string;
  role: Role;
  token: string;
}

const STORAGE_KEY = 'eventpro_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly userSignal = signal<StoredUser | null>(this.loadStoredUser());

  readonly currentUser = computed(() => this.userSignal());
  readonly isAuthenticated = computed(() => !!this.userSignal());
  readonly role = computed(() => this.userSignal()?.role ?? null);

  constructor(private http: HttpClient, private router: Router) {}

  register(payload: RegisterRequest): Observable<SuccessResponse<AuthResponse>> {
    return this.http.post<SuccessResponse<AuthResponse>>(`${this.apiUrl}/register`, payload).pipe(
      tap((res) => this.persistSession(res.data))
    );
  }

  login(payload: LoginRequest): Observable<SuccessResponse<AuthResponse>> {
    return this.http.post<SuccessResponse<AuthResponse>>(`${this.apiUrl}/login`, payload).pipe(
      tap((res) => this.persistSession(res.data))
    );
  }

  getToken(): string | null {
    return this.userSignal()?.token ?? null;
  }

  hasRole(...roles: Role[]): boolean {
    const current = this.userSignal()?.role;
    return !!current && roles.includes(current);
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }

  private persistSession(auth: AuthResponse): void {
    const stored: StoredUser = {
      userId: auth.userId,
      nom: auth.nom,
      email: auth.email,
      role: auth.role,
      token: auth.token
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    this.userSignal.set(stored);
  }

  private loadStoredUser(): StoredUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StoredUser) : null;
    } catch {
      return null;
    }
  }
}
