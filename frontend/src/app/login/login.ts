import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

type Mode = 'login' | 'register';

// Una sola pantalla para entrar o crear cuenta: el botón de abajo cambia entre las dos.
@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected mode = signal<Mode>('login');
  protected name = signal('');
  protected password = signal('');
  protected error = signal('');
  protected loading = signal(false);

  protected toggleMode(): void {
    this.mode.set(this.mode() === 'login' ? 'register' : 'login');
    this.error.set('');
  }

  protected onName(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
  }

  protected onPassword(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault(); // evita que el formulario recargue la página
    this.error.set('');

    const name = this.name().trim();
    const password = this.password();
    if (name.length < 2 || name.length > 24 || password.length < 6 || password.length > 72) {
      this.error.set('El nombre debe tener de 2 a 24 caracteres y la contraseña de 6 a 72.');
      return;
    }

    this.loading.set(true);
    const credentials = { name, password };
    const request =
      this.mode() === 'login' ? this.auth.login(credentials) : this.auth.register(credentials);

    request.subscribe({
      next: () => this.router.navigate(['/play']),
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.messageFor(err));
      },
    });
  }

  // Traduce el código de estado HTTP de la API a un mensaje para la persona
  private messageFor(err: HttpErrorResponse): string {
    switch (err.status) {
      case 401:
        return 'Nombre o contraseña incorrectos.';
      case 409:
        return 'Ese nombre ya está en uso. Elige otro.';
      case 400:
        return 'Datos no válidos: nombre de 2 a 24 caracteres y contraseña de 6 a 72.';
      case 0:
        return 'No se puede conectar con la API. ¿Está encendida?';
      default:
        return 'Ha ocurrido un error. Inténtalo de nuevo.';
    }
  }
}
