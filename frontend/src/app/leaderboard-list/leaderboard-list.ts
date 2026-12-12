import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, switchMap, timer } from 'rxjs';
import { LeaderboardApiConsumer } from '../leaderboard-api-consumer';
import { LeaderboardItem } from '../leaderboard-item/leaderboard-item';
import { LeaderboardEntry } from '../models/leaderboard-entry';

// Equivalente a la lista de Pokémon: carga los datos y pinta un componente item por fila.
@Component({
  imports: [LeaderboardItem],
  selector: 'app-leaderboard-list',
  styleUrl: './leaderboard-list.css',
  templateUrl: './leaderboard-list.html',
})
export class LeaderboardList {
  private leaderboardApiConsumer = inject(LeaderboardApiConsumer);
  protected entries = signal<LeaderboardEntry[]>([]);
  protected error = signal(false);

  constructor() {
    // "Tiempo real" con polling: pide el ranking ahora (0 ms) y luego cada 5 segundos.
    // switchMap cancela la petición anterior si aún no ha terminado.
    // takeUntilDestroyed() corta el bucle cuando el componente se destruye.
    timer(0, 5000)
      .pipe(
        switchMap(() =>
          this.leaderboardApiConsumer.getLeaderboard(20).pipe(
            // El catchError va DENTRO del switchMap: si una petición falla,
            // el polling sigue vivo y vuelve a intentarlo en 5 segundos.
            catchError(() => {
              this.error.set(true);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((entries) => {
        this.entries.set(entries);
        this.error.set(false);
      });
  }
}
