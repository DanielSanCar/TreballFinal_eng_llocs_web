import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

// El trocito de la barra superior que muestra "Entrar" o el nombre del jugador y "Salir".
@Component({
  imports: [RouterLink],
  selector: 'app-user-menu',
  styleUrl: './user-menu.css',
  templateUrl: './user-menu.html',
})
export class UserMenu {
  protected auth = inject(AuthService);
}
 