import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LeaderboardApiConsumer } from '../leaderboard-api-consumer';
import { GlobalStats } from '../models/global-stats';

// Página promocional del juego, con las estadísticas globales que da GET /api/stats.
@Component({
  imports: [RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private leaderboardApiConsumer = inject(LeaderboardApiConsumer);
  protected stats = signal<GlobalStats | null>(null);

  constructor() {
    this.leaderboardApiConsumer.getStats().subscribe((stats) => {
      this.stats.set(stats);
    });
  }
}
