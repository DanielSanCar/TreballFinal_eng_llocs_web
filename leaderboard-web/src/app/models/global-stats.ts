// Estadísticas globales (respuesta de GET /api/stats)
export interface GlobalStats {
    totalGames: number;
    totalPlayers: number;
    avgScore: number;
    topScore: number;
    gamesLast24h: number;
}
