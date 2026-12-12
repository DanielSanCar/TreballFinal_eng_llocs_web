import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api-config';
import { GlobalStats } from './models/global-stats';
import { LeaderboardEntry } from './models/leaderboard-entry';
import { Player } from './models/player';
import { NewScore, ScoreCreated } from './models/score';

// Equivalente a PokemonApiConsumer, pero consume NUESTRA API (Express + MongoDB).
@Injectable({
  providedIn: 'root',
})
export class LeaderboardApiConsumer {
  private http = inject(HttpClient);

  getLeaderboard(limit = 20): Observable<LeaderboardEntry[]> {
    return this.http.get<LeaderboardEntry[]>(`${API_URL}/leaderboard`, { params: { limit } });
  }

  getPlayerById(id: string): Observable<Player> {
    return this.http.get<Player>(`${API_URL}/players/${id}`);
  }

  getStats(): Observable<GlobalStats> {
    return this.http.get<GlobalStats>(`${API_URL}/stats`);
  }

  // El juego envía aquí la puntuación al terminar la partida.
  // El token no se añade a mano: lo pone el interceptor (auth-interceptor.ts).
  submitScore(newScore: NewScore): Observable<ScoreCreated> {
    return this.http.post<ScoreCreated>(`${API_URL}/scores`, newScore);
  }
}
