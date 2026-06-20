import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/auth';

  usuarioActual = signal<Usuario | null>(null);

  constructor() {
    const userJson = localStorage.getItem('usuario_supermercado');
    if (userJson) {
      try {
        this.usuarioActual.set(JSON.parse(userJson));
      } catch (e) {
        this.logout();
      }
    }
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        if (res && res.token) {
          localStorage.setItem('token_supermercado', res.token);
          localStorage.setItem('usuario_supermercado', JSON.stringify(res.usuario));
          this.usuarioActual.set(res.usuario);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token_supermercado');
    localStorage.removeItem('usuario_supermercado');
    this.usuarioActual.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem('token_supermercado');
  }

  getRol(): string {
    const usuario = this.usuarioActual();
    return usuario && usuario.rol ? usuario.rol : '';
  }

  estaAutenticado(): boolean {
    return !!this.getToken();
  }
}