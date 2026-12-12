import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LeaderboardApiConsumer } from '../leaderboard-api-consumer';
import { Player } from '../models/player';

// Equivalente a PokemonDetail: lee el :id de la URL y pide ese jugador a la API.
@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-player-detail',
  styleUrl: './player-detail.css',
  templateUrl: './player-detail.html',
})
export class PlayerDetail {
  private activatedRoute = inject(ActivatedRoute);
  private playerId = this.activatedRoute.snapshot.paramMap.get('id') || '';
  private leaderboardApiConsumer = inject(LeaderboardApiConsumer);
  protected player = signal<Player | null>(null);
  protected notFound = signal(false);

  constructor() {
    this.leaderboardApiConsumer.getPlayerById(this.playerId).subscribe({
      next: (player) => this.player.set(player),
      error: () => this.notFound.set(true),
    });
  }
}
