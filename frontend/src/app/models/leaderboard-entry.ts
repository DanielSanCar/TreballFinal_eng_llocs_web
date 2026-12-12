// Una fila del ranking global (respuesta de GET /api/leaderboard)
export interface LeaderboardEntry {
    rank: number;
    playerId: string;
    name: string;
    bestScore: number;
    games: number;
}
