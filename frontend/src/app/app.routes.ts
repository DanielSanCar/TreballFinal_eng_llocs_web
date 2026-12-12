import { Routes } from '@angular/router';
import { Game } from './game/game';
import { Home } from './home/home';
import { LeaderboardList } from './leaderboard-list/leaderboard-list';
import { Login } from './login/login';
import { PlayerDetail } from './player-detail/player-detail';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'leaderboard', component: LeaderboardList },
  { path: 'players/:id', component: PlayerDetail },
  { path: 'play', component: Game },
  { path: 'login', component: Login },
  { path: '**', redirectTo: '' },
];
