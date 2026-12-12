import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api-config';
import { AuthResponse, AuthUser, Credentials } from './models/auth';

interface Session {
  token: string;
  user: AuthUser;
}

const STORAGE_KEY = 'leaderboard-session';

// Guarda quién ha iniciado sesión. Es un servicio "global" (providedIn: 'root'):
// toda la aplicación comparte la misma sesión.
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private session = signal<Session | null>(this.load());

  // computed = valores que se recalculan solos cuando cambia la sesión
  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);

  register(credentials: Credentials): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, credentials)
      .pipe(tap((response) => this.start(response)));
  }

  login(credentials: Credentials): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, credentials)
      .pipe(tap((response) => this.start(response)));
  }

  logout(): void {
    this.session.set(null);
    this.store(null);
  }

  private start(response: AuthResponse): void {
    const session = { token: response.token, user: response.player };
    this.session.set(session);
    this.store(session);
  }

  // La sesión se guarda en localStorage para que siga abierta al recargar la página
  private load(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }

  private store(session: Session | null): void {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Si el navegador no deja guardar, la sesión dura solo hasta que cierres la pestaña
    }
  }
}
