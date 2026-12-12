import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LeaderboardEntry } from '../models/leaderboard-entry';

// Equivalente a PokemonListItem. Una diferencia: aquí el componente RECIBE los datos
// de la fila (entry) en vez de pedirlos por URL, porque nuestra API ya devuelve todo
// el ranking en una sola petición (hacer una petición por fila sería un desperdicio).
@Component({
  imports: [RouterLink],
  selector: 'app-leaderboard-item',
  styleUrl: './leaderboard-item.css',
  templateUrl: './leaderboard-item.html',
})
export class LeaderboardItem {
  entry = input.required<LeaderboardEntry>();
}
